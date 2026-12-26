import { Helmet } from 'react-helmet-async';
import PreciosDj from '@/components/PreciosDj';
import { discoMovilTexto, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import WarmUpAcademyBanner from '@/components/WarmUpAcademyBanner';
import BlogDJEquipoPrecio from '@/components/BlogDJEquipoPrecio';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'DJ para comunión: precio y qué incluye el servicio en España (2026)', description: 'Cuánto cuesta contratar un DJ para una comunión en España. Precios por horas, diferencias con la disco móvil y qué música se pone.', datePublished: '2026-05-27', dateModified: '2026-12-26', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/dj-para-comunion-precio' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cuesta un DJ para una comunión?', acceptedAnswer: { '@type': 'Answer', text: `${soloDjTexto(4)}. Si tiene que traer el equipo, ${discoMovilTexto(4)}. Si el restaurante ya tiene sonido, te basta con el DJ.` } },
  { '@type': 'Question', name: '¿Qué música se pone en una comunión?', acceptedAnswer: { '@type': 'Answer', text: 'Lo habitual es dividir la pista en dos momentos: durante el banquete se pone música de fondo suave o pop actual para los adultos; al final de la comida, cuando empieza el baile, se mezclan hits infantiles y juveniles (reggaeton, hits del momento) con música de los 80-90 para que bailen los mayores también.' } },
  { '@type': 'Question', name: '¿DJ o disco móvil para una comunión?', acceptedAnswer: { '@type': 'Answer', text: 'Depende del sitio. Si el restaurante tiene altavoces y te deja usarlos, basta con el DJ. Si no hay nada montado, pide una disco móvil: es el DJ con el sonido y las luces. La pantalla, el karaoke o el humo no van siempre incluidos: pregúntalo.' } },
  { '@type': 'Question', name: '¿Cuántas horas necesito al DJ en una comunión?', acceptedAnswer: { '@type': 'Answer', text: 'Lo mínimo para una comunión es 3 horas: el cóctel de bienvenida (opcional, fondo suave), el banquete (música de fondo) y la pista de baile (2-3 horas). Si quieres cubrir también la salida de la iglesia o ceremonia civil, añade 30-60 minutos extra.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'DJ para comunión precio', item: 'https://xpeak.es/blog/dj-para-comunion-precio' }] };

const PRECIOS = [
  { que: 'Solo el DJ, 3 horas', precio: rangoHoras(3) },
  { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
  { que: 'Disco móvil, 3 horas', precio: rangoDiscoMovil(3) },
  { que: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4) },
];

const EXTRAS = [
  'Pantalla con videoclips',
  'Micrófono inalámbrico para los discursos',
  'Máquina de humo o de espuma',
  'Photocall',
  'Karaoke para los niños',
];

export default function BlogDJComunion() {
  return (
    <>
      <Helmet>
        <title>DJ para comunión: precio y qué incluye 2026 | XPEAK</title>
        <meta name="description" content="Cuánto cuesta un DJ para una comunión en España. Precios por horas, diferencias con la disco móvil y qué música poner para niños y adultos." />
        <link rel="canonical" href="https://xpeak.es/blog/dj-para-comunion-precio" />
        <meta property="og:title" content="DJ para comunión: precio y qué incluye 2026 | XPEAK Blog" />
        <meta property="og:description" content="Precios de DJ para comuniones en España. Disco móvil vs DJ y qué música se pone." />
        <meta property="og:url" content="https://xpeak.es/blog/dj-para-comunion-precio" />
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
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Unirse</a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ para comunión: precio y qué incluye el servicio en España (2026)</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>La música es lo que hace que los niños sigan bailando a las 5 de la tarde y los abuelos aguanten hasta las 7. Te contamos cuánto cuesta y qué elegir para tu comunión.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>26 diciembre 2026</time>
          </div>

          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Precio de DJ para comunión por horas</h2>
              <PreciosDj filas={PRECIOS} fuentes={['xpeak', 'disco']} />
            </section>

            <BlogInlineCTA role="dj" articlePath="/blog/dj-para-comunion-precio" />

            <section>
              <h2 className="text-lg font-black mb-3">¿DJ o disco móvil para una comunión?</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>
                La diferencia es el equipo. Una disco móvil es un DJ que trae el sonido y las luces. Si el restaurante ya tiene altavoces y te deja usarlos, puedes contratar solo al DJ y ahorrarte esa parte.
              </p>
              <p className="text-base leading-relaxed" style={{ color: '#222' }}>
                En los dos casos, pregunta si ha hecho comuniones. Tiene que poner música para niños y para mayores en la misma tarde, y eso se nota más que el equipo.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black mb-2">Extras que puedes pedir</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>No todos los DJs los tienen. Pide el precio de cada uno por separado para comparar bien.</p>
              <div className="space-y-2">
                {EXTRAS.map((item, i) => (
                  <p key={item} className="p-4 rounded-xl text-sm font-medium" style={{ background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)' }}>{item}</p>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-3">Qué música se pone en una comunión</h2>
              <div className="space-y-3">
                {[
                  { momento: 'Cóctel de bienvenida', musica: 'Pop suave, fondo sin letra, lounge: para que los adultos conversen' },
                  { momento: 'Durante el banquete', musica: 'Pop actual a volumen bajo, éxitos reconocibles, sin reggaeton todavía' },
                  { momento: 'Primer baile / tarta', musica: 'La canción que elija el/la protagonista. Momento especial' },
                  { momento: 'Pista de baile (inicio)', musica: 'Hits del momento, género mixto: para enganchar a los primeros' },
                  { momento: 'Pista de baile (pleno)', musica: 'Reggaeton, pop latino, TikTok hits: los niños se vuelven locos' },
                  { momento: 'Cierre', musica: 'Clásicos de los 80-90 para que bailen también los mayores' },
                ].map((m, i) => (
                  <div key={m.momento} className="p-4 rounded-xl" style={{ background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <p className="text-xs font-bold mb-1">{m.momento}</p>
                    <p className="text-xs" style={{ color: '#3d3d4e' }}>{m.musica}</p>
                  </div>
                ))}
              </div>
            </section>

            <BlogDJEquipoPrecio contexto="comunion" tituloClass="text-lg font-black mb-4" className="" />

            <WarmUpAcademyBanner variante="tira" origen="blog:dj-para-comunion-precio" className="" />


            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {faqStructured.mainEntity.map(f => (
                  <div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <h3 className="text-sm font-bold mb-2">{f.name}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/dj-para-eventos', cat: 'Hub DJ', title: 'DJ para eventos: guía completa de precios 2026' },
                  { href: '/blog/comuniones-guia-completa', cat: 'Hub Comuniones', title: 'Comuniones en España: guía completa 2026' },
                  { href: '/blog/disco-movil-para-comuniones', cat: 'DJ', title: 'Disco móvil comuniones: precio y qué incluye' },
                  { href: '/blog/cuanto-cuesta-una-comunion-en-espana', cat: 'Comuniones', title: 'Cuánto cuesta una comunión en España 2026' },
                  { href: '/blog/animadores-infantiles-comuniones-cumpleanos', cat: 'Animación', title: 'Animadores infantiles: precios 2026 España' },
                  { href: '/blog/catering-comuniones-precio-persona', cat: 'Catering', title: 'Catering comuniones: precio por persona 2026' },
                  { href: '/blog/cuanto-cobra-un-dj-en-espana', cat: 'DJ', title: 'Cuánto cobra un DJ en España: precios 2026' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>

            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Buscas DJ para la comunión?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>En XPEAK encuentras DJs especializados en comuniones y eventos familiares en toda España. Flash Booking para urgencias.</p>
              <a href="/contratar-dj" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Ver DJs para comuniones →</a>
            </div>
          </div>
                  <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/dj-para-comunion-precio" />
</main>
        <BlogAuthor />
        <BlogShare />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-12"><KomvoBanner origen="blog" /></div>
        <BlogRelatedPosts currentSlug='/blog/dj-para-comunion-precio' tag='DJ' />
        <FooterPublic />
        <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_dj_comunion" articlePath="/blog/dj-para-comunion-precio" />
      </div>
    </>
  );
}
