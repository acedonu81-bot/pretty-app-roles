import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import AmbientBackground from '@/components/AmbientBackground';
import LegalFooter from '@/components/LegalFooter';
import xpeakLogo from '@/assets/xpeak-logo.png';

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://xpeak.es/#organization",
  "name": "XPEAK",
  "url": "https://xpeak.es",
  "logo": "https://xpeak.es/favicon.png",
  "foundingDate": "2026",
  "foundingLocation": "España",
  "description": "Directorio de profesionales para cumpleaños, bodas, fiestas y eventos en España: DJs, magos, animadores, fotógrafos, catering y más, con trato directo.",
  "contactPoint": {
    "@type": "ContactPoint",
    "email": "info@xpeak.site",
    "contactType": "customer support",
    "availableLanguage": "Spanish"
  },
  "sameAs": [
    "https://www.instagram.com/xpeaksite",
    "https://www.tiktok.com/@xpeak30",
    "https://www.linkedin.com/in/xpeak-site-79a8a3436/"
  ],
  "founder": {
    "@type": "Person",
    "@id": "https://xpeak.es/autor/daniel#persona",
    "name": "Daniel",
    "jobTitle": "Fundador y CEO",
    "url": "https://xpeak.es/autor/daniel"
  }
};

const SobreNosotros = () => {
  return (
    <div className="min-h-screen flex flex-col overflow-hidden relative" style={{ background: '#FFFFFF' }}>
      <Helmet>
        <title>Sobre XPEAK: directorio de profesionales para fiestas y eventos en España</title>
        <meta name="description" content="XPEAK es un directorio de DJs, magos, animadores, fotógrafos y otros profesionales para cumpleaños, bodas, fiestas y eventos en España. Quiénes somos y cómo trabajamos." />
        <link rel="canonical" href="https://xpeak.es/sobre-nosotros" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <AmbientBackground />

      <div className="flex-1 z-10 w-full min-w-0 max-w-3xl mx-auto px-4 py-12 w-full">
        <Link to="/" className="inline-block mb-8 text-xs font-bold transition-colors" style={{ color: '#8B6A00' }}>
          ← Volver al inicio
        </Link>

        <div className="flex items-center gap-4 mb-10">
          <img src={xpeakLogo} alt="XPEAK logo" className="w-10 h-10 object-contain" />
          <div>
            <h1 className="text-3xl font-black tracking-tight">
              Sobre <span className="text-gradient">XPEAK</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">Directorio de profesionales para fiestas y eventos en España</p>
          </div>
        </div>

        <div className="space-y-6 text-sm leading-relaxed" style={{ color: '#374151' }}>

          {/* Stats rápidas */}
          <div className="grid grid-cols-3 gap-3">
            {[
              ['130+', 'Profesionales publicados'],
              ['2026', 'Año de fundación'],
              ['España', 'Mercado principal'],
            ].map(([val, label]) => (
              <div key={label} className="glass-panel p-4 text-center" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                <p className="text-2xl font-black" style={{ color: '#8B6A00' }}>{val}</p>
                <p className="text-xs mt-1" style={{ color: '#374151' }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Historia real */}
          <div className="glass-panel p-6 md:p-8" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
            <h2 className="text-lg font-black mb-3" style={{ color: '#111' }}>La historia de XPEAK</h2>
            <p className="mb-3">
              XPEAK nació en 2026 de una frustración real con el sector de eventos en España: los profesionales más talentosos, DJs, fotógrafos, coordinadores, camareros, dependían de contactos informales, grupos de WhatsApp y llamadas de última hora para conseguir trabajo.
            </p>
            <p className="mb-3">
              Los organizadores de eventos, por su parte, perdían horas buscando profesionales disponibles, sin poder comparar precios ni ver trabajos anteriores.
            </p>
            <p>
              Decidimos construirla. XPEAK reúne en un sitio el directorio con fotos y precios, las solicitudes, el chat directo entre cliente y profesional y un contrato digital opcional. Sin intermediarios.
            </p>
          </div>

          {/* Fundador — EEAT signal */}
          <div className="glass-panel p-6 md:p-8" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
            <h2 className="text-lg font-black mb-4" style={{ color: '#111' }}>El equipo fundador</h2>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-black text-base"
                style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                D
              </div>
              <div>
                <p className="font-black text-[#111]">Daniel: Fundador y CEO</p>
                <p className="text-xs mt-1 mb-2" style={{ color: '#374151' }}>Madrid, España</p>
                <p style={{ color: '#374151' }}>
                  Especialista en el sector de eventos en España. Con experiencia directa en el ecosistema de salas, festivales y eventos privados, fundó XPEAK para resolver los problemas que él mismo vivió al intentar conectar talento con oportunidades en el sector.
                </p>
                <p className="mt-2" style={{ color: '#374151' }}>
                  Es el autor de todos los artículos del <Link to="/blog" style={{ color: '#8B6A00' }}>blog de XPEAK</Link>, donde publica guías de precios, contratos y tendencias del sector de eventos en España.
                </p>
              </div>
            </div>
          </div>

          {/* Misión */}
          <div className="glass-panel p-6 md:p-8" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
            <h2 className="text-lg font-black mb-3" style={{ color: '#111' }}>Nuestra misión</h2>
            <p className="mb-3">
              Que cada profesional del sector de eventos tenga una vitrina digital profesional, y que cada organizador encuentre al profesional adecuado en minutos, no en días.
            </p>
            <p className="mb-3">
              Creemos que el talento no debería depender de quién conoces, sino de cómo te muestras. XPEAK da a los profesionales las herramientas que antes solo tenían las grandes agencias.
            </p>
            <blockquote className="border-l-2 pl-4 italic mt-4" style={{ borderColor: '#D4AF37', color: '#4b5563' }}>
              "El sector de eventos mueve miles de millones al año en España. Los profesionales merecen una plataforma a su altura."
            </blockquote>
          </div>

          {/* Funcionalidades */}
          <div className="glass-panel p-6 md:p-8" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
            <h2 className="text-lg font-black mb-4" style={{ color: '#111' }}>Qué ofrecemos</h2>
            <ul className="space-y-3">
              {[
                ['Perfiles verificados', 'Bio, fotos, portfolio y tarifas públicas. Verificación a mano por el equipo de XPEAK: comprobamos su Instagram y que corresponde a esa persona.'],
                ['Directorio profesional', 'Búsqueda por especialidad, ciudad y disponibilidad. Acceso público.'],
                ['Flash Booking', 'Sistema de contratación urgente. Avisa al momento a los profesionales de la zona.'],
                ['Contrato digital opcional', 'Para dejar por escrito el precio, el horario y las condiciones de cancelación.'],
                ['Mensajería directa', 'Sin intermediarios. Profesional y cliente se comunican directamente.'],
              ].map(([title, desc]) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style={{ background: '#D4AF37' }} />
                  <span><strong style={{ color: '#111' }}>{title}</strong> · {desc}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cobertura */}
          <div className="glass-panel p-6 md:p-8" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
            <h2 className="text-lg font-black mb-3" style={{ color: '#111' }}>Cobertura geográfica</h2>
            <p className="mb-3">
              XPEAK está abierto a toda España. Hoy la mayoría de los profesionales están en Madrid, y después en Barcelona, Alicante y Sevilla. En otras ciudades hay menos, y el directorio enseña los que hay.
            </p>
            <p>
              El plan de expansión incluye Portugal y el sur de Francia en 2027, aprovechando la demanda de eventos internacionales y festivales europeos.
            </p>
          </div>

          {/* Transparencia / trust */}
          <div className="glass-panel p-6 md:p-8" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
            <h2 className="text-lg font-black mb-4" style={{ color: '#111' }}>Transparencia y confianza</h2>
            <ul className="space-y-2">
              {[
                'Verificación manual de cada perfil profesional antes de publicarlo.',
                'XPEAK no cobra comisión sobre el precio: lo que pactas se lo pagas directamente al profesional.',
                'Política de privacidad conforme al RGPD europeo.',
                'Datos almacenados en servidores europeos (Supabase EU-West).',
              ].map(item => (
                <li key={item} className="flex items-start gap-2 text-sm">
                  <span className="text-green-400 flex-shrink-0">✓</span>
                  <span style={{ color: '#374151' }}>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto */}
          <div className="glass-panel p-6 md:p-8" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
            <h2 className="text-lg font-black mb-3" style={{ color: '#111' }}>Contacto</h2>
            <p className="mb-4">¿Tienes preguntas, sugerencias o quieres colaborar con XPEAK?</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span style={{ color: '#374151' }}>Email:</span>
                <a href="mailto:info@xpeak.site" className="font-bold transition-all hover:opacity-80" style={{ color: '#8B6A00' }}>info@xpeak.site</a>
              </div>
              <div className="flex items-center gap-2">
                <span style={{ color: '#374151' }}>Web:</span>
                <a href="https://xpeak.es" className="font-bold transition-all hover:opacity-80" style={{ color: '#8B6A00' }}>xpeak.es</a>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/privacidad" className="text-xs underline" style={{ color: '#6b7280' }}>Política de privacidad</Link>
              <Link to="/terminos" className="text-xs underline" style={{ color: '#6b7280' }}>Términos de uso</Link>
              <Link to="/aviso-legal" className="text-xs underline" style={{ color: '#6b7280' }}>Aviso legal</Link>
              <Link to="/eliminar-cuenta" className="text-xs underline" style={{ color: '#6b7280' }}>Eliminar cuenta</Link>
            </div>
          </div>

        </div>
      </div>

      <LegalFooter />
    </div>
  );
};

export default SobreNosotros;
