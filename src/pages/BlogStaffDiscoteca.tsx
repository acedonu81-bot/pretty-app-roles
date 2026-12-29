import { Helmet } from 'react-helmet-async';
import SueldosConvenio from '@/components/SueldosConvenio';
import { CONVENIO } from '@/data/convenioDiscoteca';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const FAQ = [
  { q: '¿Cuánto cobra el personal de una discoteca?', a: `El convenio estatal de discotecas marca los mínimos de 2026, en bruto: ${CONVENIO.bartender.dia} por día suelto en barra, ${CONVENIO.rrpp.dia} en relaciones públicas, admisión o taquilla y ${CONVENIO.jefeSala.dia} como jefe o jefa de sala. La sala puede pagar más.` },
  { q: '¿Cuánto personal necesita una discoteca?', a: 'Depende de cuántas barras, puertas y reservados abras esa noche, no solo del aforo. Haz la lista por puestos: barra, sala, puerta, taquilla, guardarropa y una persona que coordine. Con eso sabrás a quién te falta.' },
  { q: '¿Cómo sé si un relaciones públicas trae gente?', a: 'Pregúntale en qué salas ha trabajado, qué noches y cuánta gente entró por su lista, y pide poder comprobarlo con la sala. Después acordad cómo se va a contar: nombre en lista, código propio o QR.' },
  { q: '¿Puedo contratar staff de sala para un evento de una sola noche?', a: 'Sí. Pon la fecha, la ciudad y el puesto en tu solicitud y te escriben los profesionales que estén libres. Para un día suelto, el convenio tiene su propio precio por día, algo más alto porque ya lleva la parte de las pagas extra.' },
];

export default function BlogStaffDiscoteca() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Staff de discoteca: funciones, sueldos y cómo contratar (2026)',
    description: 'Qué hace cada puesto de una discoteca y su sueldo mínimo en 2026 según el convenio estatal: barra, sala, puerta, relaciones públicas y DJ residente.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-03',
    dateModified: '2026-12-27',
    url: 'https://xpeak.es/blog/staff-de-discoteca-funciones-y-salario',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/staff-de-discoteca-funciones-y-salario' },
  };

  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Staff de discoteca: funciones, sueldos y cómo contratar (2026)', item: 'https://xpeak.es/blog/staff-de-discoteca-funciones-y-salario' },
  ],
};

const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };


  return (
    <>
      <Helmet>
        <title>Staff discoteca: funciones y sueldos 2026 | XPEAK</title>
        <meta name="description" content="Qué hace cada puesto de una discoteca y su sueldo mínimo en 2026 según el convenio estatal: barra, sala, puerta, relaciones públicas y DJ residente." />
        <meta name="keywords" content="staff discoteca España, hostess eventos nocturnos, relaciones públicas discoteca, personal sala nocturna, contratar staff sala" />
        <link rel="canonical" href="https://xpeak.es/blog/staff-de-discoteca-funciones-y-salario" />
        <meta property="og:title" content="Staff de discoteca: funciones y sueldos 2026" />
        <meta property="og:description" content="Funciones y sueldos mínimos de 2026 según el convenio de discotecas: barra, sala, puerta, relaciones públicas y DJ." />
        <meta property="og:url" content="https://xpeak.es/blog/staff-de-discoteca-funciones-y-salario" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Staff de discoteca: funciones y sueldos 2026" />
        <meta name="twitter:description" content="Funciones y sueldos mínimos de 2026 según el convenio de discotecas: barra, sala, puerta, relaciones públicas y DJ." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#059669' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#059669,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">
          <header className="mb-10">
            <time className="text-[0.75rem] font-bold uppercase tracking-wider" style={{ color: '#3d3d4e' }}>27 diciembre 2026</time>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-2 mb-4 leading-tight">
              Staff de discoteca: funciones, sueldos y cómo contratar (2026)
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#222' }}>
              Montar el equipo humano correcto es lo que diferencia una noche memorable de una operación caótica. Aquí tienes qué hace cada puesto y el sueldo mínimo que marca el convenio de discotecas para 2026.
            </p>
          </header>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Cuánto se cobra en cada puesto</h2>
            <SueldosConvenio puestos={['jefeSala', 'segundoJefe', 'bartender', 'cocteleria', 'rrpp', 'control', 'jefeAdmision', 'calle', 'guardarropa', 'sonido', 'djResidente']} />
            <p className="text-sm leading-relaxed mt-4" style={{ color: '#222' }}>Los vigilantes de seguridad no están en esta tabla: los pone una empresa de seguridad y van por otro convenio. Y si un relaciones públicas va a comisión, esa parte se pacta con la sala. No hay cifras oficiales.</p>
          </section>

          <BlogInlineCTA role="staff" articlePath="/blog/staff-de-discoteca-funciones-y-salario" />

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Funciones de cada perfil</h2>
            <div className="space-y-3">
              {[
                { rol: 'Hostess / Azafata', funciones: 'Control de acceso, verificación de listas VIP, asignación de zonas reservadas, primera imagen del club frente al cliente.' },
                { rol: 'Relaciones Públicas (RRPP)', funciones: 'Gestión de lista de invitados, captación de reservas de mesa, fidelización de clientes premium y coordinación con marketing del club.' },
                { rol: 'Camarero/a de sala', funciones: 'Servicio en mesa y barra, atención VIP, preparación de botellas y mixología básica. Requiere resistencia en entornos con ruido y ritmo alto.' },
                { rol: 'Coordinador/a de sala', funciones: 'Supervisión del personal, gestión de incidencias en tiempo real, coordinación con el equipo técnico y reporte al responsable del evento.' },
              ].map(item => (
                <div key={item.rol} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <p className="text-sm font-bold mb-1" style={{ color: '#059669' }}>{item.rol}</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{item.funciones}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
            <div className="space-y-4">
              {FAQ.map(f => (
                <div key={f.q} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <p className="text-sm font-bold mb-2">{f.q}</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/staff-para-eventos', cat: 'Hub Staff', title: 'Staff para eventos: guía completa 2026' },
                  { href: '/blog/como-trabajar-de-rrpp-discoteca', cat: 'Staff', title: 'Qué es un RRPP de discoteca y cómo trabajar de ello' },
                  { href: '/blog/cuanto-cobra-un-camarero-de-eventos', cat: 'Staff', title: 'Cuánto cobra un camarero de eventos 2026' },
                  { href: '/blog/precio-azafatas-eventos-espana', cat: 'Staff', title: 'Precio azafatas para eventos España 2026' },
                  { href: '/blog/contratar-barman-evento-privado', cat: 'Staff', title: 'Barman evento privado: precio 2026' },
                  { href: '/blog/como-contratar-personal-para-un-evento', cat: 'Guía', title: 'Contratar personal para un evento: guía 2026' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(5,150,105,0.1)', color: '#059669', border: '1px solid rgba(5,150,105,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(5,150,105,0.05)', border: '1px solid rgba(5,150,105,0.15)' }}>
            <p className="text-sm font-black mb-1">Encuentra personal para tu sala</p>
            <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>Hostesses, RRPPs, camareros y coordinadores. Flash Booking para urgencias.</p>
            <a href="/contratar-staff" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#059669,#B8941E)', color: '#000' }}>
              Ver staff disponible →
            </a>
          </div>
          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="presupuestos" intent="contratar-staff" articlePath="/blog/staff-de-discoteca-funciones-y-salario" />
      <BlogRelatedPosts currentSlug='/blog/staff-de-discoteca-funciones-y-salario' tag='Staff' />
        <FooterPublic />
      <BlogScrollCTA role="staff" storageKey="xpeak_scrollcta_staff_discoteca" articlePath="/blog/staff-de-discoteca-funciones-y-salario" />
      </div>
    </>
  );
}
