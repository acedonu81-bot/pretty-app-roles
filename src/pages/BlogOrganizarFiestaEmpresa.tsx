import { Helmet } from 'react-helmet-async';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import PreciosDj from '@/components/PreciosDj';
import { MENU_EMPRESA, rangoDiscoMovil, STAFF } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const article = {
  '@context': 'https://schema.org', '@type': 'Article',
  headline: 'Cómo organizar una fiesta de empresa: guía completa y presupuesto 2026',
  description: 'Cuánto cuesta organizar una fiesta de empresa: menú por persona en Madrid y Barcelona, DJ y camareros, con fuente, y la lista de qué hacer y cuándo.',
  datePublished: '2026-06-08', dateModified: '2026-12-27',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
  url: 'https://xpeak.es/blog/como-organizar-fiesta-de-empresa',
};

const breadcrumb = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Cómo organizar fiesta de empresa', item: 'https://xpeak.es/blog/como-organizar-fiesta-de-empresa' },
  ],
};

const faqStructured = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: '¿Cuánto cuesta organizar una fiesta de empresa?', acceptedAnswer: { '@type': 'Answer', text: `Lo que más pesa es la cena. En Navidad de 2026, los menús de empresa iban de ${MENU_EMPRESA.madrid} por persona en dos restaurantes de Madrid y de ${MENU_EMPRESA.barcelona} en Barcelona. La música suma poco: solo el DJ, 4 horas salen por ${rangoHoras(4)}, según la tarifa que publican los DJs de XPEAK.` } },
    { '@type': 'Question', name: '¿Qué proveedores necesito para una fiesta de empresa?', acceptedAnswer: { '@type': 'Answer', text: 'Los proveedores básicos son: venue o sala de eventos, catering o restaurante, DJ o música en vivo, fotógrafo/videógrafo (opcional), animación o actividades de team building (opcional). Plataformas como XPEAK permiten contratar DJ, staff y media desde un único lugar.' } },
    { '@type': 'Question', name: '¿Con cuánta antelación planificar una fiesta de empresa?', acceptedAnswer: { '@type': 'Answer', text: 'Para la cena de Navidad (el evento más demandado), empieza a buscar venue y proveedores en septiembre-octubre. Para otros eventos corporativos, 6-8 semanas suelen ser suficientes. En diciembre todo el mundo busca los mismos viernes.' } },
  ],
};

const CHECKLIST = [
  { fase: '3-4 meses antes', tareas: ['Definir fecha, presupuesto y nº de asistentes', 'Reservar venue o espacio', 'Confirmar si es cena, cocktail o ambos'] },
  { fase: '6-8 semanas antes', tareas: ['Contratar catering o restaurante', 'Reservar DJ o grupo musical', 'Enviar invitaciones y recoger confirmaciones'] },
  { fase: '2-3 semanas antes', tareas: ['Confirmar menú definitivo y restricciones dietéticas', 'Coordinar logística (transporte, parking)', 'Preparar programa del evento'] },
  { fase: 'Semana del evento', tareas: ['Confirmación final de asistentes al catering', 'Briefing con DJ sobre música y horarios', 'Preparar obsequios o detalles si los hay'] },
];

export default function BlogOrganizarFiestaEmpresa() {
  return (
    <>
      <Helmet>
        <title>Cómo Organizar una Fiesta de Empresa: Guía y Presupuesto 2026 | XPEAK</title>
        <meta name="description" content="Cuánto cuesta organizar una fiesta de empresa: menú por persona en Madrid y Barcelona, DJ y camareros, con fuente, y la lista de qué hacer y cuándo." />
        <link rel="canonical" href="https://xpeak.es/blog/como-organizar-fiesta-de-empresa" />
        <meta property="og:title" content="Cómo Organizar una Fiesta de Empresa: Guía 2026" />
        <meta property="og:url" content="https://xpeak.es/blog/como-organizar-fiesta-de-empresa" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <article className="max-w-5xl mx-auto px-4 py-12">
          <nav className="text-xs text-[#666] mb-6 flex gap-2">
            <a href="/" className="hover:text-[#8A6D0F]">Inicio</a><span>/</span>
            <a href="/blog" className="hover:text-[#8A6D0F]">Blog</a><span>/</span>
            <span className="text-[#333]">Cómo organizar fiesta de empresa</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 leading-tight">Cómo Organizar una Fiesta de Empresa:<br />Guía Completa y Presupuesto 2026</h1>
          <p className="text-[#555] text-sm mb-8">Actualizado el 27 de diciembre de 2026 · 4 min de lectura</p>

          <BlogAnswerBox question="¿Cuánto cuesta organizar una fiesta de empresa?">
            {faqStructured.mainEntity[0].acceptedAnswer.text}
          </BlogAnswerBox>

          <p className="text-[#333] mb-6">Una fiesta de empresa sale bien cuando la gente se queda. Para eso hacen falta tres cosas: comer sin esperas, un sitio donde se pueda hablar y música que no eche a nadie.</p>

          <BlogInlineCTA role="dj" text="¿Necesitas DJ para tu evento de empresa? Mira precios y escucha sesiones en XPEAK." articlePath="/blog/como-organizar-fiesta-de-empresa" />

          <h2 className="text-2xl font-bold mt-10 mb-4">Cuánto cuesta cada cosa</h2>
          <div className="mb-8">
            <PreciosDj
              filas={[
                { que: 'Menú de empresa en Madrid, por persona', precio: MENU_EMPRESA.madrid },
                { que: 'Menú de empresa en Barcelona, por persona', precio: MENU_EMPRESA.barcelona },
                { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
                { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
                { que: 'Camarero o personal de sala, por hora', precio: STAFF.rango },
              ]}
              fuentes={['menus', 'xpeak', 'disco', 'staff']}
            />
          </div>

          <h2 className="text-2xl font-bold mt-10 mb-4">Checklist para organizar una fiesta de empresa</h2>
          {CHECKLIST.map((fase, i) => (
            <div key={i} className="mb-6 p-4 rounded-xl border border-black/[0.08]">
              <h3 className="font-semibold mb-3" style={{ color: '#6D28D9' }}>{fase.fase}</h3>
              <ul className="space-y-2">
                {fase.tareas.map((t, j) => (
                  <li key={j} className="flex items-start gap-2 text-[#333] text-sm">
                    <span className="mt-0.5 w-4 h-4 rounded border border-black/10 shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/como-organizar-fiesta-de-empresa" />

          <h2 className="text-2xl font-bold mt-10 mb-4">Preguntas frecuentes</h2>
          {faqStructured.mainEntity.map((faq, i) => (
            <div key={i} className="mb-5 p-4 rounded-xl border border-black/[0.08]">
              <h3 className="font-semibold text-[#111] mb-2">{faq.name}</h3>
              <p className="text-[#555] text-sm">{faq.acceptedAnswer.text}</p>
            </div>
          ))}
          <BlogAuthor />
          <BlogShare />
        </article>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-12"><KomvoBanner origen="blog" /></div>
        <BlogRelatedPosts currentSlug='/blog/como-organizar-fiesta-de-empresa' tag='Eventos' />
        <FooterPublic />
        <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_organizar_fiesta_empresa" articlePath="/blog/como-organizar-fiesta-de-empresa" />
      </div>
    </>
  );
}
