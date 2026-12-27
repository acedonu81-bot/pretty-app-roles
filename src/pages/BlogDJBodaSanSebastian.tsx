import { Helmet } from 'react-helmet-async';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const slug = 'dj-bodas-san-sebastian';
const ciudad = 'San Sebastián';
const ZONAS = [
  { zona: 'San Sebastián capital', fincas: 'Palacios, hoteles con vistas al Cantábrico', nota: 'Bodas urbanas elegantes' },
  { zona: 'Gipuzkoa interior', fincas: 'Caseríos vascos restaurados, fincas verdes', nota: 'Ambiente tradicional vasco' },
  { zona: 'Bidasoa / Hendaya', fincas: 'Caseríos fronterizos con Iparralde', nota: 'Bodas transfronterizas' },
  { zona: 'Zarautz / Costa', fincas: 'Caseríos con vistas al mar', nota: 'Espectacular en verano' },
];
const faq = [
  { q: `¿Cuánto cuesta un DJ para una boda en ${ciudad}?`, a: respuestaPrecioBoda('san-sebastian') },
  { q: `¿Cuándo es la mejor época para casarse en ${ciudad}?`, a: `Julio y agosto son los meses más seguros por clima, aunque San Sebastián puede tener lluvia en cualquier época. Junio y septiembre son también populares. Los caseríos interiores tienen cobertura para lluvia, lo que permite celebraciones al exterior con plan B garantizado.` },
  { q: `¿Los DJs de ${ciudad} hacen el MC en euskera?`, a: `Algunos DJs locales ofrecen presentaciones en euskera o bilingüe (euskera/español). Es un diferencial muy valorado en bodas en el País Vasco, especialmente en familias con tradición cultural vasca. Pregunta específicamente si ofrece este servicio al solicitar presupuesto.` },
];
const faqPageSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };


const serviceSchema = { '@context': 'https://schema.org', '@type': 'Service', name: `DJs para bodas en San Sebastián`, description: `Encuentra y contrata DJs verificados para bodas y eventos en San Sebastián. Contrato digital opcional.`, serviceType: 'DJ para bodas y eventos', areaServed: { '@type': 'City', name: 'San Sebastián' }, provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, url: `https://xpeak.es/blog/dj-bodas-san-sebastian` };
export default function BlogDJBodaSanSebastian() {
  return (
    <>
      <Helmet>
        <title>DJ para bodas en San Sebastián: precio 2026 | XPEAK</title>
        <meta name="description" content={`Cuánto cuesta un DJ para una boda en ${ciudad}. Precios reales 2026, caseríos vascos y cómo contratar el mejor DJ en Gipuzkoa.`} />
        <link rel="canonical" href={`https://xpeak.es/blog/${slug}`} />
        <meta property="og:title" content={`DJ para bodas en ${ciudad}: precio 2026 | XPEAK Blog`} />
        <meta property="og:url" content={`https://xpeak.es/blog/${slug}`} />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: `DJ para bodas en ${ciudad}: precio y cómo contratar en 2026`, datePublished: '2026-06-04', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' } })}</script>
      <script type="application/ld+json">{JSON.stringify(faqPageSchema)}</script></Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <div className="flex items-center gap-3"><a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a><a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Unirse</a></div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · {ciudad} · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ para bodas en {ciudad}: precio y cómo contratar en 2026</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>{ciudad} combina bodas urbanas de lujo con celebraciones en caseríos vascos del interior de Gipuzkoa. Guía de precios para 2026.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cuesta un DJ para una boda en San Sebastián?"
              answer={respuestaPrecioBoda('san-sebastian')}
            />
          </div>
          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Precios de DJ para boda en {ciudad} (2026)</h2>
              <PreciosBodaCiudad ciudad="san-sebastian" />
            </section>
            <BlogInlineCTA role="dj" variant="upgrade" articlePath="/blog/dj-bodas-san-sebastian" />
            <section>
              <h2 className="text-lg font-black mb-4">Zonas de boda en {ciudad}</h2>
              <div className="space-y-3">{ZONAS.map((z, i) => (<div key={z.zona} className="p-4 rounded-xl" style={{ background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)' }}><div className="flex items-start justify-between mb-1"><p className="text-xs font-bold">{z.zona}</p><span className="text-[0.75rem] font-bold px-2 py-0.5 rounded ml-3 shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00' }}>{z.nota}</span></div><p className="text-xs" style={{ color: '#3d3d4e' }}>{z.fincas}</p></div>))}</div>
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">{faq.map(f => (<div key={f.q} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}><h3 className="text-sm font-bold mb-2">{f.q}</h3><p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.a}</p></div>))}</div>
            </section>
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">{[{ href: '/blog/dj-bodas-bilbao', cat: 'SEO Local', title: 'DJ para bodas en Bilbao: precio 2026' },{ href: '/blog/dj-bodas-vitoria', cat: 'SEO Local', title: 'DJ para bodas en Vitoria: precio 2026' },{ href: '/blog/cuanto-cobra-un-dj-en-espana', cat: 'DJ', title: 'Cuánto cobra un DJ en España: precios 2026' }].map(link => (<a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}><span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.15)' }}>{link.cat}</span><span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span></a>))}</div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Buscas DJ para tu boda en {ciudad}?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>Di la fecha y el lugar de la boda, y te contestan los DJs que pueden ir. Contrato digital opcional.</p>
              <a href="/contratar-dj" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Ver DJs →</a>
            </div>
          </div>
                  <DJResourcesAffiliate role="dj" />

                  <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/dj-bodas-san-sebastian" />
</main>
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/dj-bodas-san-sebastian' tag='DJ' />
        <FooterPublic />
        <BlogScrollCTA role="dj" storageKey={`xpeak_scrollcta_${slug}`} articlePath="/blog/dj-bodas-san-sebastian" />
      </div>
    </>
  );
}
