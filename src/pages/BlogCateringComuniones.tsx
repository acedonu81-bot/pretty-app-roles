import { Helmet } from 'react-helmet-async';
import CtaProfesional from '@/components/CtaProfesional';
import PreciosDj from '@/components/PreciosDj';
import { COMUNION, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { euros } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Catering para comuniones en España: precio por persona y qué incluye (2027)', description: 'Cuánto cuesta el catering de una comunión: 90 € el cubierto de media, la cuenta según tus invitados, qué formato elegir y cómo gastar menos.', datePublished: '2026-05-07',
  dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/catering-comuniones-precio-persona' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cuesta el catering para una comunión por persona?', acceptedAnswer: { '@type': 'Answer', text: `El cubierto de una comunión sale por ${COMUNION.cubierto} de media en 2026, y va de ${COMUNION.cubiertoRango}, según la Asociación Española de Consumidores.` } },
  { '@type': 'Question', name: '¿Cuántos camareros necesito para la comunión?', acceptedAnswer: { '@type': 'Answer', text: 'Depende de si sirves en mesa o pones bufé o cóctel. Pregunta primero si van dentro del precio del catering, y cuántos mandan para tu número de invitados.' } },
  { '@type': 'Question', name: '¿Cómo elegir entre banquete sentado y cóctel para una comunión?', acceptedAnswer: { '@type': 'Answer', text: 'Sentados es más cómodo para los mayores. De pie se habla más y los niños se mueven a gusto. Si tienes de todo, haz cóctel y reserva unas mesas para los abuelos.' } },
  { '@type': 'Question', name: '¿Qué incluye el precio del catering de una comunión?', acceptedAnswer: { '@type': 'Answer', text: 'Varía por empresa, pero lo habitual incluye: menú por platos o buffet, personal de sala, mantelería y vajilla, y limpieza. Normalmente NO incluye: bebidas alcohólicas premium, tarta de comunión, alquiler del espacio, animación para niños ni DJ. Pide siempre el desglose detallado.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Catering comuniones precio por persona', item: 'https://xpeak.es/blog/catering-comuniones-precio-persona' }] };

const FORMATOS = [
  { formato: 'Cóctel de pie', incluye: 'Canapés, pinchos y bebida', ideal: 'Para que la gente se mueva y hable' },
  { formato: 'Banquete sentado', incluye: 'Entrantes, plato principal, postre y bebida', ideal: 'Para familias con mayores' },
  { formato: 'Bufé', incluye: 'Varios platos y cada uno se sirve', ideal: 'Para muchos niños' },
  { formato: 'Cóctel y banquete', incluye: 'Aperitivo de pie y luego menú en mesa', ideal: 'Para una celebración larga' },
  { formato: 'Merienda', incluye: 'Salado, dulce y refrescos', ideal: 'Para comuniones por la tarde o con poco presupuesto' },
];

/** Cuenta con el cubierto medio. */
const CUENTA = [30, 50, 80, 100].map(n => ({ que: `Comida para ${n} personas, a ${COMUNION.cubierto}`, precio: `${euros(n * parseInt(COMUNION.cubierto))} €` }));

export default function BlogCateringComuniones() {
  return (
    <>
      <Helmet>
        <title>Catering comuniones: precio por persona 2027 | XPEAK</title>
        <meta name="description" content="Cuánto cuesta el catering de una comunión: 90 € el cubierto de media, la cuenta según tus invitados, qué formato elegir y cómo gastar menos." />
        <link rel="canonical" href="https://xpeak.es/blog/catering-comuniones-precio-persona" />
        <meta property="og:title" content="Catering comuniones: precio por persona 2027 | XPEAK Blog" />
        <meta property="og:description" content="Cuánto cuesta el catering de una comunión: 90 € el cubierto de media, la cuenta según tus invitados, qué formato elegir y cómo gastar menos." />
        <meta property="og:url" content="https://xpeak.es/blog/catering-comuniones-precio-persona" />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#B45309' }}>XPEAK</a>
          <div className="flex items-center gap-3"><a href="/blog" className="text-xs font-bold" style={{ color: '#3d3d4e' }}>Blog</a><a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#B45309,#B8941E)', color: '#000' }}>Unirse</a></div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#B45309' }}>Catering · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Catering para comuniones en España: precio por persona y qué incluye (2027)</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>El catering es la partida más importante del presupuesto de una comunión. Aquí tienes cuánto sale el cubierto, la cuenta según tus invitados y qué preguntar.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>
          <div className="space-y-10">

            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta la comida de una comunión</h2>
              <PreciosDj
                filas={[{ que: 'Cubierto por persona, de menos a más', precio: COMUNION.cubiertoRango }, ...CUENTA]}
                fuentes={['comunion']}
              />
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Qué formato elegir</h2>
              <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
                <table className="w-full text-xs">
                  <thead><tr style={{ background: 'rgba(180,83,9,0.08)', borderBottom: '1px solid rgba(0,0,0,0.06)' }}><th className="text-left px-4 py-3 font-bold">Formato</th><th className="px-4 py-3 font-bold text-left">Qué lleva</th><th className="px-4 py-3 font-bold text-left hidden sm:table-cell">Cuándo</th></tr></thead>
                  <tbody>{FORMATOS.map((row, i) => (<tr key={row.formato} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.015)', borderBottom: '1px solid rgba(0,0,0,0.04)' }}><td className="px-4 py-3 font-medium">{row.formato}</td><td className="px-4 py-3">{row.incluye}</td><td className="px-4 py-3 hidden sm:table-cell" style={{ color: '#3d3d4e' }}>{row.ideal}</td></tr>))}</tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">¿Qué suele incluir y qué no incluye el catering?</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl" style={{ background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.15)' }}>
                  <p className="text-sm font-bold mb-3" style={{ color: '#22c55e' }}>✓ Normalmente incluido</p>
                  <ul className="space-y-1.5">
                    {['Menú por platos o buffet (según formato)', 'Personal de sala durante el servicio', 'Mantelería y vajilla', 'Pan, agua y vino básico', 'Servicio de café e infusiones', 'Limpieza posterior del espacio'].map(i => <li key={i} className="text-xs" style={{ color: '#3d3d4e' }}>· {i}</li>)}
                  </ul>
                </div>
                <div className="p-4 rounded-xl" style={{ background: 'rgba(255,95,86,0.04)', border: '1px solid rgba(255,95,86,0.15)' }}>
                  <p className="text-sm font-bold mb-3" style={{ color: '#ff5f56' }}>✗ Normalmente aparte</p>
                  <ul className="space-y-1.5">
                    {['Bebidas alcohólicas premium y destilados', 'Tarta de comunión', 'Alquiler del espacio', 'Animación infantil o DJ', 'Decoración floral', 'Photocall o atrezzo'].map(i => <li key={i} className="text-xs" style={{ color: '#3d3d4e' }}>· {i}</li>)}
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Los extras</h2>
              <PreciosDj
                filas={[
                  { que: 'Animación infantil', precio: COMUNION.animacion },
                  { que: 'Mago', precio: COMUNION.mago },
                  { que: 'Mesa dulce', precio: COMUNION.mesaDulce },
                  { que: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4) },
                ]}
                fuentes={['comunion', 'disco']}
              />
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Cómo gastar menos sin que se note</h2>
              <ol className="list-decimal pl-5 space-y-3 text-base leading-relaxed" style={{ color: '#222' }}>
                <li><strong>Pide menú infantil.</strong> Los niños comen menos. No pagues por ellos un cubierto de adulto.</li>
                <li><strong>Evita el domingo a mediodía.</strong> Es cuando todos quieren celebrar. Un sábado te da más margen.</li>
                <li><strong>El mismo encargo a tres sitios.</strong> Misma fecha, mismas personas, mismo formato. Así comparas de verdad.</li>
                <li><strong>Pregunta qué no entra.</strong> Tarta, copas, sala y horas de más suelen ir aparte.</li>
                <li><strong>Producto de temporada.</strong> Deja que el cocinero te proponga y te saldrá mejor de precio.</li>
              </ol>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-3">
                {faqStructured.mainEntity.map(q => (
                  <details key={q.name} className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.07)' }}>
                    <summary className="flex items-center justify-between px-4 py-3.5 cursor-pointer text-sm font-bold list-none" style={{ background: 'rgba(0,0,0,0.02)' }}>
                      {q.name}
                      <span className="text-xs ml-3 flex-shrink-0" style={{ color: '#B45309' }}>+</span>
                    </summary>
                    <div className="px-4 py-3 text-base leading-relaxed" style={{ color: '#3d3d4e', background: 'rgba(0,0,0,0.2)' }}>
                      {q.acceptedAnswer.text}
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <section className="rounded-2xl p-6 text-center" style={{ background: 'rgba(180,83,9,0.06)', border: '1px solid rgba(180,83,9,0.2)' }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#B45309' }}>¿Buscas catering para tu comunión?</p>
              <h3 className="text-xl font-black mb-3">Encuentra camareros y catering en XPEAK</h3>
              <p className="text-sm mb-5" style={{ color: '#3d3d4e' }}>Mira perfiles y escríbeles con tu fecha. También hay DJs y animación infantil.</p>
              <a href="/contratar-catering" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#B45309,#B8941E)', color: '#000' }}>
                Ver profesionales de catering →
              </a>
            </section>

            <section>
              <h2 className="text-base font-black mb-4" style={{ color: '#333' }}>Artículos relacionados</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { href: '/blog/comuniones-guia-completa', cat: 'Hub Comuniones', title: 'Comuniones en España: guía completa 2027' },
                  { href: '/blog/catering-boda-precio-por-persona', title: 'Catering de boda: precio por persona' },
                  { href: '/blog/cuantos-camareros-necesito-para-mi-boda', title: 'Cuántos camareros necesito para mi celebración' },
                  { href: '/blog/disco-movil-para-comuniones', title: 'Disco móvil para comuniones: precios' },
                  { href: '/blog/animadores-infantiles-comuniones-cumpleanos', title: 'Animadores infantiles para comuniones' },
                ].map(a => (
                  <a key={a.href} href={a.href} className="p-3 rounded-lg text-sm font-medium transition-all hover:scale-[1.01]" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)', color: '#222' }}>
                    {a.title} →
                  </a>
                ))}
              </div>
            </section>
          </div>
                  <BlogEmailCapture variant="presupuestos" intent="contratar-staff" articlePath="/blog/catering-comuniones-precio-persona" />
</main>
        <DJResourcesAffiliate role="catering" />
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/catering-comuniones-precio-persona' tag='Catering' />
        <CtaProfesional slug="catering" origen="blog" />
        <FooterPublic />
        <BlogScrollCTA role="general" storageKey="xpeak_scrollcta_catering_comuniones" articlePath="/blog/catering-comuniones-precio-persona" />
      </div>
    </>
  );
}
