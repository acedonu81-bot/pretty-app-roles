import { Helmet } from 'react-helmet-async';
import CtaProfesional from '@/components/CtaProfesional';
import PreciosDj from '@/components/PreciosDj';
import { MENU_EMPRESA, rangoDiscoMovil, STAFF } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Cómo organizar una fiesta de empresa: checklist completo y proveedores (2026)', description: 'Checklist para organizar la fiesta de empresa mes a mes, qué formato elegir y cuánto cuestan el menú, el DJ y los camareros, con la fuente.', datePublished: '2026-05-04',
  dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/como-organizar-fiesta-empresa' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cuesta organizar una fiesta de empresa?', acceptedAnswer: { '@type': 'Answer', text: `Lo que más pesa es la cena. En Navidad de 2026, los menús de empresa iban de ${MENU_EMPRESA.madrid} por persona en dos restaurantes de Madrid y de ${MENU_EMPRESA.barcelona} en Barcelona. La música suma poco: solo el DJ, 4 horas salen por ${rangoHoras(4)}, según la tarifa que publican los DJs de XPEAK.` } },
  { '@type': 'Question', name: '¿Con cuánta antelación organizar la fiesta de empresa?', acceptedAnswer: { '@type': 'Answer', text: 'Para fiestas de fin de año (noviembre-diciembre) es imprescindible empezar a organizar en agosto-septiembre. Los espacios y DJs para diciembre se reservan con 3-4 meses de antelación mínimo. Para eventos de team building o celebraciones puntuales fuera de temporada alta, 4-6 semanas es suficiente.' } },
  { '@type': 'Question', name: '¿Qué proveedores necesito para una fiesta de empresa?', acceptedAnswer: { '@type': 'Answer', text: 'Los básicos son: espacio o local, catering (o restaurante con menú cerrado), DJ o música, y personal de sala si no lo incluye el espacio. Opcionales según el presupuesto: fotógrafo, animador o showman, photocall, transporte, y coordinador de eventos. Para más de 100 personas es muy recomendable contratar un coordinador.' } },
  { '@type': 'Question', name: '¿Cuál es el formato más habitual para la fiesta de empresa en España?', acceptedAnswer: { '@type': 'Answer', text: 'La cena con menú cerrado y baile después es lo más fácil de organizar. Si el equipo es joven o hay mucha gente, un cóctel de pie da más juego. Y si no os conocéis mucho, haz antes una actividad corta.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Cómo organizar fiesta de empresa', item: 'https://xpeak.es/blog/como-organizar-fiesta-empresa' }] };

const CHECKLIST = [
  { fase: '3-4 meses antes', items: ['Definir presupuesto total por persona', 'Elegir fecha y formato del evento', 'Reservar espacio / local', 'Contratar DJ o música'] },
  { fase: '2 meses antes', items: ['Cerrar catering o restaurante', 'Contratar personal de sala si aplica', 'Confirmar número de asistentes', 'Enviar invitaciones internas'] },
  { fase: '1 mes antes', items: ['Confirmar todos los proveedores', 'Cerrar menú definitivo con alergias', 'Planificar timing del evento', 'Preparar decoración y photocall'] },
  { fase: 'Semana del evento', items: ['Confirmar asistencia final', 'Briefing con todos los proveedores', 'Revisar acceso y logística del espacio', 'Preparar detalles para los empleados'] },
];

export default function BlogFiestaEmpresa() {
  return (
    <>
      <Helmet>
        <title>Fiesta de empresa: cómo organizarla 2026 | XPEAK</title>
        <meta name="description" content="Checklist para organizar la fiesta de empresa mes a mes, qué formato elegir y cuánto cuestan el menú, el DJ y los camareros, con la fuente." />
        <link rel="canonical" href="https://xpeak.es/blog/como-organizar-fiesta-empresa" />
        <meta property="og:title" content="Organizar fiesta de empresa: checklist 2026 | XPEAK Blog" />
        <meta property="og:description" content="Checklist para organizar la fiesta de empresa mes a mes, qué formato elegir y cuánto cuestan el menú, el DJ y los camareros, con la fuente." />
        <meta property="og:url" content="https://xpeak.es/blog/como-organizar-fiesta-empresa" />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#6D28D9' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>Unirse</a>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6D28D9' }}>Eventos · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Cómo organizar una fiesta de empresa: checklist completo y proveedores (2026)</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Si te ha tocado organizarla a ti, aquí tienes qué hacer cada mes y cuánto cuesta cada cosa.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>
          <div className="space-y-10">

            <section>
              <h2 className="text-lg font-black mb-5">Checklist por fases</h2>
              <div className="space-y-4">
                {CHECKLIST.map(fase => (
                  <div key={fase.fase} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-xs font-black mb-3" style={{ color: '#6D28D9' }}>{fase.fase}</p>
                    <ul className="space-y-2">
                      {fase.items.map(item => (
                        <li key={item} className="flex items-start gap-2 text-xs" style={{ color: '#222' }}>
                          <span className="flex-shrink-0 mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center" style={{ borderColor: 'rgba(109,40,217,0.4)' }}></span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta cada cosa</h2>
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
              <p className="text-base leading-relaxed mt-4" style={{ color: '#222' }}>Empieza por la cena, porque se paga por persona. Divide lo que cuesta el DJ entre los que vais y verás que es lo que menos sube la cuenta.</p>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Qué formato elegir</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { formato: 'Cena en restaurante + DJ', desc: 'El clásico de fin de año. Menú cerrado, espacio privado y DJ para la sobremesa.' },
                  { formato: 'Cóctel en espacio exclusivo', desc: 'Rooftop, finca o club privado con barra libre y catering de pie. Más informal y dinámico.' },
                  { formato: 'Team building + cena', desc: 'Actividad de día (karting, escape room, cocina) seguida de cena de empresa. Refuerza la cohesión.' },
                  { formato: 'Evento con showman o actuación', desc: 'Monologuista, mago o artista como elemento central del evento. Da tema de conversación para semanas.' },
                ].map(f => (
                  <div key={f.formato} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.025)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-bold">{f.formato}</p>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{f.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">{faqStructured.mainEntity.map(f => (<div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}><h3 className="text-sm font-bold mb-2">{f.name}</h3><p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p></div>))}</div>
            </section>

            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(109,40,217,0.04)', border: '1px solid rgba(109,40,217,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Buscas DJ o camareros para tu fiesta de empresa?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>Mira perfiles y precios, o cuéntanos la fecha y te escriben ellos.</p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <a href="/contratar-dj" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>Ver DJs →</a>
                <a href="/contratar-camareros" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'rgba(0,0,0,0.05)', border: '1px solid #777', color: '#111' }}>Ver camareros →</a>
              </div>
            </div>
          </div>
                  <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/como-organizar-fiesta-empresa" />
</main>
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/como-organizar-fiesta-empresa' tag='Eventos' />
        <CtaProfesional slug="" origen="blog" />
        <FooterPublic />
        <BlogScrollCTA role="empresario" storageKey="xpeak_scrollcta_fiesta_empresa" articlePath="/blog/como-organizar-fiesta-empresa" />
      </div>
    </>
  );
}
