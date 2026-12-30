import { Helmet } from 'react-helmet-async';
import { Zap, ArrowLeft } from 'lucide-react';
import PreciosOficio from '@/components/PreciosOficio';
import { CONVENIO } from '@/data/convenioDiscoteca';
import { rangoPersonal, respuestaCamareros } from '@/data/preciosOficios';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import FichasRealesTira from '@/components/FichasRealesTira';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';
import BlogPrimerPaso from '@/components/BlogPrimerPaso';

const FUENTES_CAMAREROS = [
  { nombre: 'Qamarero, guía de contratación por horas (julio de 2025)', href: 'https://qamarero.com/blog/contratar-camareros-por-horas-guia/', dato: 'De 12 a 20 € por hora', mide: 'Rango general de tarifas por hora según la guía. No indica ciudad, si lleva IVA ni mínimo de horas' },
  { nombre: 'Qamarero, convenio de hostelería de Madrid (actualizada en junio de 2026)', href: 'https://qamarero.com/blog/convenio-de-hosteleria-de-madrid/', dato: '1.250,91 € brutos al mes, nivel III, 14 pagas', mide: 'Salario base de un camarero según las tablas de 2025, vigentes en 2026. La guía estima unos 10 a 11 € brutos por hora' },
];

export default function BlogCamarerosPrecio() {
  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Cuánto cobra un camarero de eventos por horas en España (2027)', item: 'https://xpeak.es/blog/cuanto-cobra-un-camarero-de-eventos' },
  ],
};

const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: '¿Cuánto cobra un camarero de eventos por horas en España?', acceptedAnswer: { '@type': 'Answer', text: respuestaCamareros } },
      { '@type': 'Question', name: '¿Cuánto cobra un barman para una boda?', acceptedAnswer: { '@type': 'Answer', text: `No hay una tarifa pública de barman para bodas. Como referencia oficial, el convenio estatal de discotecas marca un mínimo de ${CONVENIO.cocteleria.dia} brutos por día para un bartender de coctelería en 2026. Pregunta si la barra, el hielo y la cristalería van incluidos.` } },
      { '@type': 'Question', name: '¿Cuántos camareros necesito para mi boda?', acceptedAnswer: { '@type': 'Answer', text: 'La regla estándar es 1 camarero por cada 10 personas en cena sentada, y 1 por cada 15-20 en formato cóctel. Para una boda de 100 personas necesitas entre 5 y 10 camareros.' } },
    ],
  };

  const articleStructured = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Cuánto cobra un camarero de eventos por horas en España (2027)',
    datePublished: '2026-04-01',
    dateModified: '2026-10-27',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    description: 'Guía completa de precios de camareros para eventos en España 2027: bodas, empresas, fiestas privadas. Cuánto cobran y cuántos necesitas.',
  };

  return (
    <>
      <Helmet>
        <title>Cuánto cobra un camarero de eventos 2027 | XPEAK</title>
        <meta name="description" content="Guía completa de precios de camareros para eventos en España 2027: bodas, empresas y fiestas privadas. Cuánto cobran y cuántos necesitas contratar." />
        <link rel="canonical" href="https://xpeak.es/blog/cuanto-cobra-un-camarero-de-eventos" />
        <meta property="og:title" content="Cuánto cobra un camarero de eventos en España 2027 | XPEAK" />
        <meta property="og:type" content="article" />
        <meta property="og:url" content="https://xpeak.es/blog/cuanto-cobra-un-camarero-de-eventos" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Cuánto cobra un camarero de eventos en España 2027" />
        <meta name="twitter:description" content="Guía completa de precios de camareros para eventos en España 2027: bodas, empresas y fiestas privadas." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(articleStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#2563EB' }}>XPEAK</a>
          <a href="/auth?mode=register"
            className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#2563EB,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
            <BlogPrimerPaso rol="staff" articlePath="/blog/cuanto-cobra-un-camarero-de-eventos" />
          <a href="/contratar-camareros" className="inline-flex items-center gap-1.5 text-xs mb-6 transition-opacity hover:opacity-60"
            style={{ color: 'rgba(37,99,235,0.7)' }}>
            <ArrowLeft size={12} /> Contratar camareros
          </a>

          <div className="mb-4">
            <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded"
              style={{ background: 'rgba(37,99,235,0.08)', color: '#2563EB', border: '1px solid rgba(37,99,235,0.2)' }}>
              Guía de precios · 2027
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-4 leading-tight">
            Cuánto cobra un camarero de eventos por horas en España (2027)
          </h1>
          <p className="text-base sm:text-base mb-8 leading-relaxed" style={{ color: '#333' }}>
            Si estás organizando una boda, un evento de empresa o una fiesta privada y necesitas personal de sala, aquí tienes cuánto cuesta y de dónde sale cada cifra.
          </p>

          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-black mb-3">Cuánto cuesta un camarero</h2>
            <PreciosOficio oficio="camareros" />
          </div>

          <section className="mb-8">
            <h2 className="text-xl sm:text-2xl font-black mb-3">Qué dicen las fuentes publicadas</h2>
            <p className="text-base leading-relaxed mb-4" style={{ color: '#333' }}>
              Casi ninguna empresa de personal para eventos publica su tarifa por hora. Además de las nuestras, estas son las que hemos podido comprobar, y qué miden:
            </p>
            <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
              <table className="w-full text-xs">
                <thead><tr style={{ background: 'rgba(37,99,235,0.08)', borderBottom: '1px solid rgba(0,0,0,0.06)' }}><th className="text-left px-4 py-3 font-bold">Fuente</th><th className="text-left px-4 py-3 font-bold">Dato</th><th className="text-left px-4 py-3 font-bold">Qué mide</th></tr></thead>
                <tbody>
                  {FUENTES_CAMAREROS.map((f, i) => (
                    <tr key={f.nombre} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.015)', borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                      <td className="px-4 py-3 font-medium align-top"><a href={f.href} target="_blank" rel="noopener noreferrer nofollow" style={{ color: '#2563EB' }}>{f.nombre}</a></td>
                      <td className="px-4 py-3 font-bold align-top">{f.dato}</td>
                      <td className="px-4 py-3 align-top">{f.mide}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs mt-3 leading-relaxed" style={{ color: '#666' }}>
              Revisado el 27 de octubre de 2026. Los sueldos son lo que cobra el camarero, no lo que paga el cliente: el precio al cliente suma la empresa, los costes laborales y el margen.
            </p>
          </section>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl sm:text-2xl font-black mb-3">¿Cuánto cobra un camarero de eventos en España?</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#333' }}>{respuestaCamareros}</p>
              <p className="text-base leading-relaxed" style={{ color: '#333' }}>
                No damos una cifra por ciudad porque todavía no hay bastantes tarifas publicadas en cada una. Pide presupuesto a dos o tres con el mismo encargo y lo sabrás para la tuya.
              </p>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-black mb-3">Precio de camareros para bodas</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#333' }}>
                Las bodas son el evento donde más se nota la diferencia entre un camarero genérico y uno especializado. Cuenta así el personal:
              </p>
              <ul className="space-y-2 mb-4">
                {[
                  'Cóctel de bienvenida (1-1,5h): 1 camarero por cada 20 invitados',
                  'Cena sentada (2-3h): 1 camarero por cada 10 invitados',
                  'Barra libre (2-3h): 1 bartender por cada 30-40 personas',
                  'Recogida y limpieza: incluida en el precio según acuerdo',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm" style={{ color: '#333' }}>
                    <span style={{ color: '#2563EB' }}>—</span> {item}
                  </li>
                ))}
              </ul>
              <p className="text-base leading-relaxed" style={{ color: '#333' }}>
                Para una cena sentada de 100 personas hacen falta unos 10 camareros. Seis horas de los 10 salen por <strong style={{ color: '#111' }}>{rangoPersonal(60)}</strong> con esa tarifa.
              </p>
            </section>

            <FichasRealesTira roles={['staff', 'camarero']} titulo="Camareros y staff que ya están en XPEAK" articlePath="/blog/cuanto-cobra-un-camarero-de-eventos" />
            <BlogInlineCTA role="staff" articlePath="/blog/cuanto-cobra-un-camarero-de-eventos" />

            <section>
              <h2 className="text-xl sm:text-2xl font-black mb-3">Camareros para eventos de empresa</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#333' }}>
                En eventos corporativos (presentaciones, cenas de empresa, coffee breaks), lo que cambia es cuánta gente necesitas:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {[
                  { tipo: 'Coffee break corporativo', precio: '1 camarero por cada 50 personas' },
                  { tipo: 'Cóctel de empresa', precio: '1 camarero por cada 20 personas' },
                  { tipo: 'Cena de gala', precio: '1 camarero por cada 8 personas' },
                  { tipo: 'Jornada de empresa (8h)', precio: '1 camarero por cada 30 personas' },
                ].map(({ tipo, precio }) => (
                  <div key={tipo} className="p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-xs font-bold mb-1">{tipo}</p>
                    <p className="text-xs" style={{ color: '#444' }}>{precio}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-black mb-3">¿Cuántos camareros necesito para mi evento?</h2>
              <div className="space-y-3 mb-4">
                {[
                  { formato: 'Cóctel / aperitivo', ratio: '1 camarero / 15-20 personas' },
                  { formato: 'Cena sentada con servicio', ratio: '1 camarero / 8-10 personas' },
                  { formato: 'Buffet libre', ratio: '1 camarero / 25-30 personas' },
                  { formato: 'Barra libre', ratio: '1 bartender / 30-40 personas' },
                  { formato: 'Boda completa (cóctel + cena + barra)', ratio: '1 camarero / 10 invitados (aprox.)' },
                ].map(({ formato, ratio }) => (
                  <div key={formato} className="flex items-center justify-between p-3 rounded-lg text-sm"
                    style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <span style={{ color: '#222' }}>{formato}</span>
                    <span className="font-bold text-xs" style={{ color: '#2563EB' }}>{ratio}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-black mb-3">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {[
                  { q: '¿El precio incluye desplazamiento?', a: 'Depende del profesional. En XPEAK cada perfil especifica si incluye desplazamiento o si se factura aparte. Habitual: incluido hasta 30km, a partir de ahí se factura por kilómetro.' },
                  { q: '¿Qué uniforme llevan los camareros?', a: 'El estándar para eventos formales es camisa blanca, pantalón negro y delantal. Para bodas de gala, algunos camareros ofrecen traje o frac por un suplemento. Especifícalo en tu solicitud.' },
                  { q: '¿Puedo cancelar la contratación?', a: 'Sí. Los contratos de XPEAK incluyen cláusulas de cancelación estándar: sin coste hasta 7 días antes, 50% del caché entre 7 y 48 horas, 100% en cancelaciones con menos de 48 horas.' },
                ].map(({ q, a }) => (
                  <div key={q} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                    <p className="text-sm font-bold mb-2">{q}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#444' }}>{a}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/staff-para-eventos', cat: 'Hub Staff', title: 'Staff para eventos: guía completa 2027' },
                  { href: '/blog/cuantos-camareros-necesito-para-mi-boda', cat: 'Bodas', title: 'Cuántos camareros necesito para mi boda' },
                  { href: '/blog/staff-de-discoteca-funciones-y-salario', cat: 'Staff', title: 'Staff de discoteca: funciones y sueldos 2027' },
                  { href: '/blog/cuanto-cuesta-una-boda-en-espana', cat: 'Bodas', title: 'Cuánto cuesta una boda en España 2027' },
                  { href: '/blog/contratar-barman-evento-privado', cat: 'Staff', title: 'Barman evento privado: precio 2027' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(37,99,235,0.1)', color: '#2563EB', border: '1px solid rgba(37,99,235,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="mt-12 rounded-2xl p-7 text-center" style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.15)' }}>
            <h2 className="text-xl font-black mb-2">Encuentra camareros para tu evento</h2>
            <p className="text-sm mb-5" style={{ color: '#444' }}>
              Flash Booking para urgencias · Contrato digital opcional
            </p>
            <a href="/contratar-camareros"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-black text-sm transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#2563EB,#B8941E)', color: '#000' }}>
              <Zap size={14} /> Publicar oferta
            </a>
          </div>
          <DJResourcesAffiliate role="camareros" />
          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="presupuestos" intent="contratar-staff" articlePath="/blog/cuanto-cobra-un-camarero-de-eventos" />
        <BlogRelatedPosts currentSlug='/blog/cuanto-cobra-un-camarero-de-eventos' tag='Camareros' />
        <FooterPublic />
        <BlogScrollCTA role="staff_pro" storageKey="xpeak_scrollcta_camareros_precio_v2" articlePath="/blog/cuanto-cobra-un-camarero-de-eventos" />
      </div>
    </>
  );
}
