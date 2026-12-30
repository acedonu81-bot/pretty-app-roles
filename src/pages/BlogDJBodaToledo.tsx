import { Helmet } from 'react-helmet-async';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';
const slug = 'dj-bodas-toledo'; const ciudad = 'Toledo';
const ZONAS = [{ zona: 'Toledo capital', fincas: 'Palacios medievales, conventos, casas de Toledo', nota: 'Patrimonio UNESCO, impresionante' },{ zona: 'Cigarrales del Tajo', fincas: 'Cigarrales con vistas a la ciudad medieval', nota: 'La vista más icónica de España' },{ zona: 'Montes de Toledo', fincas: 'Fincas de caza y olivar', nota: 'Espacioso y tranquilo' },{ zona: 'La Sagra', fincas: 'Fincas y cortijos cerca de Madrid', nota: 'Accesible desde Madrid (50 min)' }];
const faq = [{ q: `¿Cuánto cuesta un DJ para una boda en ${ciudad}?`, a: respuestaPrecioBoda('toledo') },{ q: `¿Qué son los cigarrales y por qué son tan especiales para bodas?`, a: `Los cigarrales son fincas históricas en las colinas frente a Toledo, con vistas directas a la ciudad medieval. Son el venue de boda más fotogénico de Castilla-La Mancha, muy demandados por parejas madrileñas y extranjeras.` },{ q: `¿Toledo está cerca de Madrid para bodas de destino?`, a: `Sí, solo 75 km de Madrid (45-60 min). Es uno de los destinos de boda más populares entre los madrileños que buscan un venue histórico y bonito sin alejarse mucho de la capital.` }];
const faqPageSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };


const serviceSchema = { '@context': 'https://schema.org', '@type': 'Service', name: `DJs para bodas en Toledo`, description: `Encuentra y contrata DJs verificados para bodas y eventos en Toledo. Contrato digital opcional.`, serviceType: 'DJ para bodas y eventos', areaServed: { '@type': 'City', name: 'Toledo' }, provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, url: `https://xpeak.es/blog/dj-bodas-toledo` };
export default function BlogDJBodaToledo() {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: "DJ para bodas en Toledo: precio 2027",
    description: respuestaPrecioBoda('toledo'),
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-06-07',
    dateModified: '2026-12-27',
    url: "https://xpeak.es/blog/dj-bodas-toledo",
    mainEntityOfPage: { '@type': 'WebPage', '@id': "https://xpeak.es/blog/dj-bodas-toledo" },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: "DJ para bodas en Toledo: precio 2027", item: "https://xpeak.es/blog/dj-bodas-toledo" },
    ],
  };

        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
  return (<><Helmet><title>DJ para bodas en Toledo: precio 2027 | XPEAK</title><meta name="description" content={`Cuánto cuesta un DJ para una boda en ${ciudad}. Precios 2027, cigarrales, palacios medievales y cómo contratar el mejor DJ.`} /><link rel="canonical" href={`https://xpeak.es/blog/${slug}`} /><meta property="og:title" content={`DJ bodas ${ciudad} 2027 | XPEAK`} /><meta property="og:url" content={`https://xpeak.es/blog/${slug}`} /><meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" /><meta name="twitter:card" content="summary_large_image" /><script type="application/ld+json">{JSON.stringify(serviceSchema)}</script><script type="application/ld+json">{JSON.stringify(articleSchema)}</script><script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script><script type="application/ld+json">{JSON.stringify(faqPageSchema)}</script></Helmet>
  <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
    <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto"><a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a><div className="flex items-center gap-3"><a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a><a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Unirse</a></div></nav>
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
      <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
      <div className="mb-8"><p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · {ciudad} · XPEAK Blog</p><h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ para bodas en {ciudad}: precio y cómo contratar en 2027</h1><p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>{ciudad} es el destino de boda histórico más demandado de Castilla-La Mancha, con sus cigarrales de lujo y vistas únicas a la ciudad medieval. A solo 45 minutos de Madrid. Guía de precios 2027.</p><time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time><BlogAnswerBox question={`¿Cuánto cuesta un DJ para una boda en ${ciudad}?`} answer={respuestaPrecioBoda('toledo')} /></div>
      <div className="space-y-10">
        <section><h2 className="text-lg font-black mb-4">Precios DJ boda en {ciudad} (2027)</h2><PreciosBodaCiudad ciudad="toledo" /></section>
        <BlogInlineCTA role="dj" variant="upgrade" articlePath="/blog/dj-bodas-toledo" />
        <section><h2 className="text-lg font-black mb-4">Zonas de boda en {ciudad}</h2><div className="space-y-3">{ZONAS.map((z,i)=>(<div key={z.zona} className="p-4 rounded-xl" style={{background:i%2===0?'rgba(0,0,0,0.025)':'rgba(0,0,0,0.015)',border:'1px solid rgba(0,0,0,0.04)'}}><div className="flex items-start justify-between mb-1"><p className="text-xs font-bold">{z.zona}</p><span className="text-[0.75rem] font-bold px-2 py-0.5 rounded ml-3 shrink-0" style={{background:'rgba(212,175,55,0.1)',color: '#8B6A00'}}>{z.nota}</span></div><p className="text-xs" style={{color:'#3d3d4e'}}>{z.fincas}</p></div>))}</div></section>
        <section><h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2><div className="space-y-4">{faq.map(f=>(<div key={f.q} className="p-5 rounded-xl" style={{background:'rgba(0,0,0,0.03)',border:'1px solid rgba(0,0,0,0.06)'}}><h3 className="text-sm font-bold mb-2">{f.q}</h3><p className="text-sm leading-relaxed" style={{color:'#222'}}>{f.a}</p></div>))}</div></section>
        <div className="p-6 rounded-2xl text-center" style={{background:'rgba(212,175,55,0.04)',border:'1px solid rgba(212,175,55,0.12)'}}><p className="text-sm font-black mb-2">¿Buscas DJ para tu boda en {ciudad}?</p><p className="text-xs mb-4" style={{color:'#3d3d4e'}}>XPEAK conecta con DJs verificados en Toledo y Castilla-La Mancha. Contrato digital opcional.</p><a href="/contratar-dj" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black" style={{background:'linear-gradient(90deg,#D4AF37,#B8941E)',color:'#000'}}>Ver DJs de bodas en {ciudad} →</a></div>
      </div>
              <DJResourcesAffiliate role="dj" />

              <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/dj-bodas-toledo" />
</main>
    <BlogAuthor />
    <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/dj-bodas-toledo' tag='DJ' />
        <FooterPublic />
    <BlogScrollCTA role="dj" storageKey={`xpeak_scrollcta_${slug}`} articlePath="/blog/dj-bodas-toledo" />
  </div></>);
}
