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
const slug = 'dj-bodas-las-palmas'; const ciudad = 'Las Palmas de Gran Canaria';
const ZONAS = [{ zona: 'Las Palmas capital', fincas: 'Vegueta histórico, hoteles urbanos', nota: 'Ciudad viva todo el año' },{ zona: 'Sur de Gran Canaria', fincas: 'Maspalomas, resorts de lujo, fincas dunares', nota: 'Turismo internacional masivo' },{ zona: 'Cumbre / Tejeda', fincas: 'Fincas en el corazón de la isla, vistas espectaculares', nota: 'Íntimo y único' },{ zona: 'Valle de Agaete', fincas: 'Fincas entre palmeras y mar', nota: 'Verde y atlántico' }];
const faq = [{ q: `¿Cuánto cuesta un DJ para una boda en ${ciudad}?`, a: respuestaPrecioBoda('las-palmas') },{ q: `¿Gran Canaria es buen destino para bodas de destino internacionales?`, a: `Sí. Los resorts de Maspalomas y la Playa del Inglés reciben miles de bodas de parejas del norte de Europa cada año. Los DJs de la zona trabajan habitualmente con bodas en inglés, alemán y escandinavo.` },{ q: `¿Hay que preocuparse por la lluvia en Gran Canaria?`, a: `No en el sur. El sur de la isla tiene un clima desértico con lluvia casi inexistente. El norte y la cumbre sí tienen lluvia y niebla. Para bodas al exterior en verano, el sur de la isla es prácticamente infalible.` }];
const faqPageSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };

const serviceSchema = { '@context': 'https://schema.org', '@type': 'Service', name: `DJs para bodas en Las Palmas de Gran Canaria`, description: `Encuentra y contrata DJs verificados para bodas y eventos en Las Palmas de Gran Canaria. Contrato digital opcional.`, serviceType: 'DJ para bodas y eventos', areaServed: { '@type': 'City', name: 'Las Palmas de Gran Canaria' }, provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, url: `https://xpeak.es/blog/dj-bodas-las-palmas` };
export default function BlogDJBodaLasPalmas() {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: "DJ para bodas en Las Palmas Gran Canaria: precio 2027",
    description: respuestaPrecioBoda('las-palmas'),
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-06-07',
    dateModified: '2026-12-27',
    url: "https://xpeak.es/blog/dj-bodas-las-palmas",
    mainEntityOfPage: { '@type': 'WebPage', '@id': "https://xpeak.es/blog/dj-bodas-las-palmas" },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: "DJ para bodas en Las Palmas Gran Canaria: precio 2027", item: "https://xpeak.es/blog/dj-bodas-las-palmas" },
    ],
  };

        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
  return (<><Helmet><title>DJ para bodas en Las Palmas Gran Canaria: precio 2027 | XPEAK</title><meta name="description" content={`Cuánto cuesta un DJ para una boda en ${ciudad}. Precios 2027, Maspalomas, bodas de destino y cómo contratar el mejor DJ.`} /><link rel="canonical" href={`https://xpeak.es/blog/${slug}`} /><meta property="og:title" content={`DJ bodas Las Palmas 2027 | XPEAK`} /><meta property="og:url" content={`https://xpeak.es/blog/${slug}`} /><meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" /><meta name="twitter:card" content="summary_large_image" /><script type="application/ld+json">{JSON.stringify(serviceSchema)}</script><script type="application/ld+json">{JSON.stringify(articleSchema)}</script><script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script><script type="application/ld+json">{JSON.stringify(faqPageSchema)}</script></Helmet>
  <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
    <PortadaRevista foto={fotoCiudad('las-palmas')!}>
        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · {ciudad} · XPEAK Blog</p>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ para bodas en Las Palmas de Gran Canaria: precio 2027</h1>
        <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Gran Canaria es uno de los destinos de boda internacional más populares de España, con sol garantizado y resorts de primer nivel en el sur. Guía de precios para bodas en 2027.</p>
        <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
    </PortadaRevista>
    <CuerpoRevista>
        <BlogAnswerBox question={`¿Cuánto cuesta un DJ para una boda en ${ciudad}?`} answer={respuestaPrecioBoda('las-palmas')} />
      <div className="space-y-10">
        <section><h2 className="text-lg font-black mb-4">Precios DJ boda en Gran Canaria (2027)</h2><PreciosBodaCiudad ciudad="las-palmas" /></section>
        <FotoGrande foto={foto('local-1', 'Salón de bodas montado')} />
        <section><h2 className="text-lg font-black mb-4">Zonas de boda en Gran Canaria</h2><div className="space-y-3">{ZONAS.map((z,i)=>(<div key={z.zona} className="p-4 rounded-xl" style={{background:i%2===0?'rgba(0,0,0,0.025)':'rgba(0,0,0,0.015)',border:'1px solid rgba(0,0,0,0.04)'}}><div className="flex items-start justify-between mb-1"><p className="text-xs font-bold">{z.zona}</p><span className="text-[0.75rem] font-bold px-2 py-0.5 rounded ml-3 shrink-0" style={{background:'rgba(212,175,55,0.1)',color: '#8B6A00'}}>{z.nota}</span></div><p className="text-xs" style={{color:'#3d3d4e'}}>{z.fincas}</p></div>))}</div></section>
        <section><h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2><div className="space-y-4">{faq.map(f=>(<div key={f.q} className="p-5 rounded-xl" style={{background:'rgba(0,0,0,0.03)',border:'1px solid rgba(0,0,0,0.06)'}}><h3 className="text-sm font-bold mb-2">{f.q}</h3><p className="text-sm leading-relaxed" style={{color:'#222'}}>{f.a}</p></div>))}</div></section>
        <div className="p-6 rounded-2xl text-center" style={{background:'rgba(212,175,55,0.04)',border:'1px solid rgba(212,175,55,0.12)'}}><p className="text-sm font-black mb-2">¿Buscas DJ para tu boda en Gran Canaria?</p><p className="text-xs mb-4" style={{color:'#3d3d4e'}}>XPEAK conecta con DJs verificados en Canarias. Contrato digital opcional.</p><a href="/contratar-dj" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black" style={{background:'linear-gradient(90deg,#D4AF37,#B8941E)',color:'#000'}}>Ver DJs de bodas en Gran Canaria →</a></div>
      </div>

    </CuerpoRevista>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <BlogAuthor />
    <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/dj-bodas-las-palmas' tag='DJ' />
    </div>
        <FooterPublic />
  </div></>);
}
