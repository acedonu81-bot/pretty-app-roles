import { Helmet } from 'react-helmet-async';
import { FotoGrande } from '@/components/blog-guia/GuiaRevista';
import { CuerpoRevista, PortadaRevista } from '@/components/blog-guia/RevistaSencilla';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';
const slug = 'dj-bodas-santander'; const ciudad = 'Santander';
const ZONAS = [{ zona: 'Santander capital', fincas: 'Palacio de la Magdalena, casonas cántabras', nota: 'Elegante, vistas al Cantábrico' },{ zona: 'Valles de Cantabria', fincas: 'Fincas rurales entre prados verdes', nota: 'Paisaje único, muy fotogénico' },{ zona: 'Costa cántabra', fincas: 'Caserones y hoteles con vistas al mar', nota: 'Bodas al aire libre en verano' },{ zona: 'Liébana / Picos de Europa', fincas: 'Fincas de montaña, naturaleza impresionante', nota: 'Para bodas íntimas de aventura' }];
const faq = [{ q: `¿Cuánto cuesta un DJ para una boda en ${ciudad}?`, a: respuestaPrecioBoda('santander') },{ q: `¿Cuándo es la mejor época para casarse en ${ciudad}?`, a: `Julio y agosto son los meses más seguros por clima. Cantabria tiene el clima más húmedo de España con lluvias frecuentes en otoño e invierno. Para bodas al exterior, el verano es imprescindible.` },{ q: `¿Los DJs de Cantabria están acostumbrados a venues con acústica compleja?`, a: `Sí. Las casonas cántabras y los palacios históricos suelen tener acústica difícil. Los DJs locales conocen bien estos espacios y vienen preparados con el equipo adecuado.` }];
const faqPageSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };

const serviceSchema = { '@context': 'https://schema.org', '@type': 'Service', name: `DJs para bodas en Santander`, description: `Encuentra y contrata DJs verificados para bodas y eventos en Santander. Contrato digital opcional.`, serviceType: 'DJ para bodas y eventos', areaServed: { '@type': 'City', name: 'Santander' }, provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, url: `https://xpeak.es/blog/dj-bodas-santander` };
export default function BlogDJBodaSantander() {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: "DJ para bodas en Santander: precio 2027",
    description: respuestaPrecioBoda('santander'),
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-06-07',
    dateModified: '2026-12-27',
    url: "https://xpeak.es/blog/dj-bodas-santander",
    mainEntityOfPage: { '@type': 'WebPage', '@id': "https://xpeak.es/blog/dj-bodas-santander" },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: "DJ para bodas en Santander: precio 2027", item: "https://xpeak.es/blog/dj-bodas-santander" },
    ],
  };

        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
  return (<><Helmet><title>DJ para bodas en Santander: precio 2027 | XPEAK</title><meta name="description" content={`Cuánto cuesta un DJ para una boda en ${ciudad}. Precios 2027, casonas cántabras, Picos de Europa y cómo contratar.`} /><link rel="canonical" href={`https://xpeak.es/blog/${slug}`} /><meta property="og:title" content={`DJ bodas ${ciudad} 2027 | XPEAK`} /><meta property="og:url" content={`https://xpeak.es/blog/${slug}`} /><meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" /><meta name="twitter:card" content="summary_large_image" /><script type="application/ld+json">{JSON.stringify(serviceSchema)}</script><script type="application/ld+json">{JSON.stringify(articleSchema)}</script><script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script><script type="application/ld+json">{JSON.stringify(faqPageSchema)}</script></Helmet>
  <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
    <PortadaRevista foto={fotoCiudad('santander')!}>
        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · {ciudad} · XPEAK Blog</p>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ para bodas en {ciudad}: precio y cómo contratar en 2027</h1>
        <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>{ciudad} y Cantabria ofrecen bodas entre prados verdes, casonas históricas y vistas al Cantábrico. Una combinación única para parejas que buscan naturaleza y elegancia. Precios reales.</p>
        <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
    </PortadaRevista>
    <CuerpoRevista>
        <BlogAnswerBox question={`¿Cuánto cuesta un DJ para una boda en ${ciudad}?`} answer={respuestaPrecioBoda('santander')} />
      <div className="space-y-10">
        <section><h2 className="text-lg font-black mb-4">Precios DJ boda en {ciudad} (2027)</h2><PreciosBodaCiudad ciudad="santander" /></section>
        <FotoGrande foto={foto('boda-2', 'Dos novios bromean el día de su boda')} />
        <section><h2 className="text-lg font-black mb-4">Zonas de boda en {ciudad}</h2><div className="space-y-3">{ZONAS.map((z,i)=>(<div key={z.zona} className="p-4 rounded-xl" style={{background:i%2===0?'rgba(0,0,0,0.025)':'rgba(0,0,0,0.015)',border:'1px solid rgba(0,0,0,0.04)'}}><div className="flex items-start justify-between mb-1"><p className="text-xs font-bold">{z.zona}</p><span className="text-[0.75rem] font-bold px-2 py-0.5 rounded ml-3 shrink-0" style={{background:'rgba(212,175,55,0.1)',color: '#8B6A00'}}>{z.nota}</span></div><p className="text-xs" style={{color:'#3d3d4e'}}>{z.fincas}</p></div>))}</div></section>
        <section><h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2><div className="space-y-4">{faq.map(f=>(<div key={f.q} className="p-5 rounded-xl" style={{background:'rgba(0,0,0,0.03)',border:'1px solid rgba(0,0,0,0.06)'}}><h3 className="text-sm font-bold mb-2">{f.q}</h3><p className="text-sm leading-relaxed" style={{color:'#222'}}>{f.a}</p></div>))}</div></section>
        <div className="p-6 rounded-2xl text-center" style={{background:'rgba(212,175,55,0.04)',border:'1px solid rgba(212,175,55,0.12)'}}><p className="text-sm font-black mb-2">¿Buscas DJ para tu boda en {ciudad}?</p><p className="text-xs mb-4" style={{color:'#3d3d4e'}}>Di la fecha y el lugar de la boda, y te contestan los DJs que pueden ir. Contrato digital opcional.</p><a href="/contratar-dj" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black" style={{background:'linear-gradient(90deg,#D4AF37,#B8941E)',color:'#000'}}>Ver DJs →</a></div>
      </div>

    </CuerpoRevista>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <BlogAuthor />
    <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/dj-bodas-santander' tag='DJ' />
    </div>
        <FooterPublic />
  </div></>);
}
