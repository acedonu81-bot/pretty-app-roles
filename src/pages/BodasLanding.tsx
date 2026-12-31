import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Zap, Star, Shield, ArrowRight, Headphones, Wine, Camera, UtensilsCrossed,
  Sparkles, Music2, Mic2, Disc3,
} from 'lucide-react';
import { BODA_TOTAL, DISCO_MOVIL, STAFF } from '@/data/preciosDjFuentes';
import { TARIFAS } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';

const SERVICIOS = [
  {
    icon: Headphones,
    title: 'DJ de boda',
    desc: 'Profesionales con experiencia en bodas, no en clubs. Saben gestionar ceremonia, cóctel, cena y baile.',
    href: '/contratar-dj',
    precio: `${TARIFAS.p25}-${TARIFAS.p75} € la hora`,
    tag: 'Más solicitado',
  },
  {
    icon: Wine,
    title: 'Catering de boda',
    desc: 'Banquetes sentados, cócteles, barra libre y menús personalizados. Opciones vegetarianas y sin gluten.',
    href: '/contratar-catering',
    precio: 'Pide presupuesto',
    tag: 'Imprescindible',
  },
  {
    icon: Camera,
    title: 'Fotógrafo de boda',
    desc: 'Cobertura completa: ceremonia, reportaje de pareja y banquete. Con o sin videógrafo incluido.',
    href: '/contratar-fotografo',
    precio: 'Pide presupuesto',
    tag: '',
  },
  {
    icon: UtensilsCrossed,
    title: 'Camareros de boda',
    desc: 'Personal de sala profesional para el cóctel y el banquete. Ratio correcto según tus invitados.',
    href: '/contratar-camareros',
    precio: `${STAFF.rango} la hora`,
    tag: '',
  },
  {
    icon: Sparkles,
    title: 'Maquillaje nupcial',
    desc: 'Maquilladores especializados en novias. Incluye prueba previa y servicio el día del evento.',
    href: '/contratar-maquillaje',
    precio: 'Pide presupuesto',
    tag: '',
  },
  {
    icon: Music2,
    title: 'Música en vivo',
    desc: 'Solistas, cuartetos de cuerda, grupos de jazz o bandas. Para la ceremonia o el cóctel.',
    href: '/blog/musica-en-vivo-para-bodas',
    precio: 'Pide presupuesto',
    tag: '',
  },
  {
    icon: Mic2,
    title: 'Maestro de ceremonias',
    desc: 'El MC conduce el evento, anima los discursos y mantiene el ritmo de la noche.',
    href: '/blog/maestro-de-ceremonias-boda-precio-guia',
    precio: 'Pide presupuesto',
    tag: '',
  },
  {
    icon: Disc3,
    title: 'Disco móvil',
    desc: 'DJ + equipo completo de sonido, luces y efectos. Ideal para fincas sin instalación propia.',
    href: '/contratar-disco-movil',
    precio: `${DISCO_MOVIL.p25}-${DISCO_MOVIL.p75} € la hora`,
    tag: '',
  },
];

const FAQS = [
  {
    q: '¿Cuánto cuesta una boda en España en 2027?',
    a: `De media, ${BODA_TOTAL.media}, según una encuesta de Raisin a 1.500 personas. Lo más caro es el catering, con ${BODA_TOTAL.catering} de media. Un DJ para 6 horas sale entre ${6 * TARIFAS.p25} y ${6 * TARIFAS.p75} €, según la tarifa que publican ${TARIFAS.djs} DJs en XPEAK.`,
  },
  {
    q: '¿Con cuánta antelación debo contratar los proveedores?',
    a: 'Para bodas en temporada alta (mayo-octubre): 9-12 meses para catering y fotógrafo, 6-9 meses para DJ y camareros. Para bodas en temporada baja o fechas entre semana, 3-6 meses suele ser suficiente. Si necesitas proveedores con poca antelación, al pedir presupuesto en XPEAK avisamos al momento a los profesionales de tu zona.',
  },
  {
    q: '¿Cuántos camareros necesito para mi boda?',
    a: 'Depende de si sirves en mesa, pones bufé o haces cóctel. Pregunta primero si ya van incluidos en el catering. En nuestra guía de camareros tienes la cuenta según tus invitados.',
  },
  {
    q: '¿Puedo contratar varios proveedores a la vez?',
    a: 'Sí. Con XPEAK puedes gestionar DJ, fotógrafo, camareros y maquillaje en paralelo desde el mismo panel, con contratos digitales independientes para cada profesional.',
  },
];

const BLOG_POSTS = [
  { href: '/blog/10-errores-contratar-dj-boda', icon: Headphones, title: 'Los 10 errores al contratar un DJ para tu boda', desc: 'Sin contrato, reservar tarde, confundir perfiles… evítalos todos.' },
  { href: '/blog/cuanto-cuesta-una-boda-en-espana', icon: Star, title: '¿Cuánto cuesta una boda en España en 2027?', desc: 'Desglose real por partidas: catering, DJ, fotógrafo y más.' },
  { href: '/blog/cuantos-camareros-necesito-para-mi-boda', icon: UtensilsCrossed, title: 'Cuántos camareros necesito para mi boda', desc: 'Tabla de ratios por número de invitados y tipo de servicio.' },
  { href: '/blog/musica-en-vivo-para-bodas', icon: Music2, title: 'Música en vivo para bodas: precios 2027', desc: 'Solistas, bandas, jazz y cuartetos de cuerda. Cuándo elegir cada formato.' },
  { href: '/blog/maestro-de-ceremonias-boda-precio-guia', icon: Mic2, title: 'Maestro de ceremonias: precio y guía 2027', desc: 'Qué hace el MC, cuánto cobra y cómo elegirlo.' },
  { href: '/blog/fotografo-boda', icon: Camera, title: 'Cómo contratar un fotógrafo de boda en España', desc: 'Precios por ciudad, qué incluye y cómo elegir el profesional.' },
];

export default function BodasLanding() {
  const [pedir, setPedir] = useState(false);
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Proveedores de Boda en España | XPEAK',
    provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    areaServed: { '@type': 'Country', name: 'España' },
    description: 'Directorio de profesionales para bodas en España: DJs, catering, fotógrafos, camareros, maquillaje y música en vivo. Flash Booking para urgencias.',
    url: 'https://xpeak.es/bodas',
    serviceType: 'Contratación de proveedores de boda',
  };

  const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <Helmet>
        <title>Proveedores para Bodas en España 2027: DJ, Catering, Fotógrafo | XPEAK</title>
        <meta name="description" content="Contrata DJ, catering, fotógrafo, camareros, maquillaje y música en vivo para tu boda en España. Profesionales verificados, Flash Booking para urgencias." />
        <meta name="keywords" content="proveedores boda España, contratar DJ boda, catering boda España, fotógrafo boda, camareros boda, maquillaje novia, música en vivo boda, maestro de ceremonias boda" />
        <link rel="canonical" href="https://xpeak.es/bodas" />
        <meta property="og:title" content="Proveedores para Bodas en España 2027 | XPEAK" />
        <meta property="og:description" content="Directorio de profesionales para bodas: DJ, catering, fotógrafo, camareros, maquillaje y música en vivo. Flash Booking para urgencias." />
        <meta property="og:url" content="https://xpeak.es/bodas" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#222' }}>

        {/* Nav */}
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#D4AF37' }}>XPEAK</a>
          <div className="flex items-center gap-3 sm:gap-4">
            <a href="/blog" className="text-xs font-bold hidden sm:block transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register"
              className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Unirse
            </a>
          </div>
        </nav>

        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 sm:pb-16">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#7a6216' }}>
              España · Bodas 2027
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 leading-tight">
            Todos los proveedores para tu boda
          </h1>
          <p className="text-sm sm:text-lg mb-8 max-w-2xl leading-relaxed" style={{ color: 'rgba(0,0,0,0.6)' }}>
            DJ, catering, fotógrafo, camareros, maquillaje y música en vivo en toda España. Pides presupuesto gratis y sin registro, y te contestan los que están libres.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => setPedir(true)}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              <Zap size={15} /> Pedir presupuesto
            </button>
            <a href="/presupuesto-boda"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.12)', color: '#222' }}>
              Calcular cuánto cuesta <ArrowRight size={14} />
            </a>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y" style={{ borderColor: 'rgba(0,0,0,0.06)', background: 'rgba(212,175,55,0.05)' }}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8">
            {[
              { label: 'Cómo funciona', value: 'Te contestan los que están libres', icon: <Zap size={16} /> },
              { label: 'Boda media en España (Raisin)', value: BODA_TOTAL.media, icon: <Star size={16} /> },
              { label: 'Contrato', value: 'Opcional', icon: <Shield size={16} /> },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(212,175,55,0.12)', color: '#7a6216' }}>
                  {s.icon}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest font-bold mb-0.5" style={{ color: 'rgba(0,0,0,0.4)' }}>{s.label}</p>
                  <p className="text-sm font-black">{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Servicios */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <h2 className="text-xl sm:text-2xl font-black mb-2">Proveedores de boda en XPEAK</h2>
          <p className="text-sm mb-8" style={{ color: 'rgba(0,0,0,0.6)' }}>
            Todos los profesionales que necesitas, verificados y con contrato digital opcional.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SERVICIOS.map(s => (
              <a key={s.href} href={s.href}
                className="flex items-start gap-4 p-5 rounded-xl transition-all hover:scale-[1.02] group"
                style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(212,175,55,0.12)', color: '#7a6216' }}>
                  <s.icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="text-sm font-black">{s.title}</p>
                    {s.tag && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded"
                        style={{ background: 'rgba(212,175,55,0.12)', color: '#7a6216', border: '1px solid rgba(212,175,55,0.25)' }}>
                        {s.tag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed mb-2" style={{ color: 'rgba(0,0,0,0.6)' }}>{s.desc}</p>
                  <p className="text-xs font-bold" style={{ color: '#7a6216' }}>{s.precio}</p>
                </div>
                <ArrowRight size={14} className="flex-shrink-0 mt-1 transition-transform group-hover:translate-x-1"
                  style={{ color: 'rgba(0,0,0,0.2)' }} />
              </a>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <h2 className="text-xl sm:text-2xl font-black mb-6 sm:mb-8">Preguntas frecuentes sobre proveedores de boda</h2>
          <div className="space-y-4">
            {FAQS.map(faq => (
              <div key={faq.q} className="p-5 rounded-xl"
                style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)' }}>
                <p className="text-sm font-bold mb-2">{faq.q}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'rgba(0,0,0,0.55)' }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Guías del blog */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <h2 className="text-xl sm:text-2xl font-black mb-2">Guías para organizar tu boda</h2>
          <p className="text-sm mb-6" style={{ color: 'rgba(0,0,0,0.6)' }}>
            Todo lo que necesitas saber antes de contratar.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BLOG_POSTS.map(post => (
              <a key={post.href} href={post.href}
                className="flex items-start gap-4 p-5 rounded-xl transition-all hover:scale-[1.02]"
                style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(212,175,55,0.12)', color: '#7a6216' }}>
                  <post.icon size={18} />
                </div>
                <div>
                  <p className="text-sm font-black leading-snug mb-1.5">{post.title}</p>
                  <p className="text-xs leading-relaxed" style={{ color: 'rgba(0,0,0,0.6)' }}>{post.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20 text-center">
          <div className="rounded-2xl p-7 sm:p-10"
            style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)' }}>
            <h2 className="text-xl sm:text-3xl font-black mb-3">¿Organizas una boda en España?</h2>
            <p className="text-sm mb-6" style={{ color: 'rgba(0,0,0,0.55)' }}>
              Pide presupuesto gratis y sin registro. Te contestan los que están libres.
            </p>
            <button type="button" onClick={() => setPedir(true)}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              <Zap size={15} /> Pedir presupuesto
            </button>
          </div>
        </section>

        <FooterPublic />
      </div>
      {pedir && <ParticularRequestModal onClose={() => setPedir(false)} inicial={{ eventType: 'Boda' }} />}
    </>
  );
}
