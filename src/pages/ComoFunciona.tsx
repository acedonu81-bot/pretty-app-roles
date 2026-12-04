import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import AmbientBackground from '@/components/AmbientBackground';
import LegalFooter from '@/components/LegalFooter';

// 30 nov 2026: página de evidencia verificable para buscadores e IAs (GeoRank pedía
// pruebas claras sobre verificación, solicitudes/presupuestos y costes). Cada dato
// lo confirmó Daniel. Si cambia el flujo (botones, radio de reparto, precios), cambiar aquí.

const FAQS: { q: string; a: string }[] = [
  {
    q: '¿Cómo verifica XPEAK a los profesionales?',
    a: 'Antes de publicar un perfil comprobamos que su Instagram es real, está activo y es de quien dice ser, revisamos que la ficha muestre trabajos reales en eventos y hablamos con el profesional por el chat de XPEAK.',
  },
  {
    q: '¿Cualquiera puede aparecer en XPEAK?',
    a: 'No. Los perfiles se revisan antes de publicarse.',
  },
  {
    q: '¿Cómo pido presupuesto a un profesional?',
    a: 'Pulsa Contactar en su ficha o envía una solicitud con la fecha, el lugar y el tipo de evento. La solicitud llega a los profesionales de ese servicio a menos de 150 km de tu evento; los que estén disponibles pulsan Me interesa y te escriben por el chat para hablar de precio y detalles.',
  },
  {
    q: '¿Tengo que dar mi teléfono para pedir presupuesto?',
    a: 'No. El teléfono es opcional; toda la conversación puede hacerse por el chat de XPEAK.',
  },
  {
    q: '¿Cuánto cuesta usar XPEAK si quiero contratar?',
    a: 'Nada. XPEAK no cobra a quien contrata por buscar, enviar solicitudes ni hablar con profesionales.',
  },
  {
    q: '¿XPEAK cobra comisión sobre el precio del profesional?',
    a: 'No. Lo que pactas con el profesional se lo pagas directamente a él; XPEAK no se queda con ningún porcentaje.',
  },
  {
    q: '¿Cuánto paga un profesional por estar en XPEAK?',
    a: 'Una suscripción mensual: Profesional (6,99 €) o Premium (14,99 €). Con Premium las solicitudes le llegan antes y su ficha sale primero.',
  },
];

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Cómo contratar a un profesional para tu evento en XPEAK',
    step: [
      { '@type': 'HowToStep', position: 1, name: 'Contacta o envía una solicitud', text: 'Elige a un profesional y pulsa Contactar, o rellena una solicitud con la fecha, el lugar y el tipo de evento. El teléfono es opcional.' },
      { '@type': 'HowToStep', position: 2, name: 'La solicitud llega a profesionales cercanos', text: 'Llega a los profesionales de ese servicio que están a menos de 150 km de tu evento.' },
      { '@type': 'HowToStep', position: 3, name: 'Te escriben los disponibles', text: 'Los que estén disponibles pulsan Me interesa y te escriben por el chat.' },
      { '@type': 'HowToStep', position: 4, name: 'Os ponéis de acuerdo', text: 'En el chat habláis de precio y detalles. Uno pulsa Proponer acuerdo y, si el otro acepta, quedáis Conectados.' },
    ],
  },
];

const panel = { background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' };
const dot = <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style={{ background: '#D4AF37' }} />;

const ComoFunciona = () => {
  return (
    <div className="min-h-screen flex flex-col overflow-hidden relative" style={{ background: '#FFFFFF' }}>
      <Helmet>
        <title>Cómo funciona XPEAK: verificación, solicitudes y costes</title>
        <meta name="description" content="Cómo verifica XPEAK a los profesionales de eventos, cómo llegan las solicitudes y presupuestos y cuánto cuesta: sin comisión sobre el precio pactado." />
        <link rel="canonical" href="https://xpeak.es/como-funciona" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <AmbientBackground />

      <main className="flex-1 z-10 w-full min-w-0 max-w-3xl mx-auto px-4 py-12">
        <Link to="/" className="inline-block mb-8 text-xs font-bold transition-colors" style={{ color: '#8B6A00' }}>
          ← Volver al inicio
        </Link>

        <h1 className="text-3xl font-black tracking-tight mb-3" style={{ color: '#111' }}>
          Cómo funciona <span className="text-gradient">XPEAK</span>
        </h1>
        <p className="text-sm leading-relaxed mb-10" style={{ color: '#374151' }}>
          XPEAK es un directorio de profesionales para eventos en España: DJs, camareros, fotógrafos, animadores y más.
          Así se revisa a cada profesional, así llega tu solicitud y esto es lo que cuesta.
        </p>

        <div className="space-y-6 text-sm leading-relaxed" style={{ color: '#374151' }}>
          <section id="verificacion" className="glass-panel p-6 md:p-8" style={panel}>
            <h2 className="text-lg font-black mb-4" style={{ color: '#111' }}>1. Cómo verificamos a los profesionales</h2>
            <ul className="space-y-3">
              {[
                ['Instagram revisado', 'comprobamos que el perfil de Instagram enlazado es real, está activo y es de quien dice ser.'],
                ['Trabajos reales', 'cada ficha muestra fotos, vídeos o sesiones de eventos que el profesional ha hecho de verdad.'],
                ['Contacto comprobado', 'antes de aprobar el perfil hablamos con el profesional por el chat de XPEAK.'],
                ['Reseñas ligadas a trabajos reales', 'solo se puede valorar después de un trabajo cerrado en XPEAK (contratación confirmada en la plataforma, o las dos partes confirman que el servicio se hizo). El organizador valora al profesional y el profesional al organizador. Cada reseña la revisa el equipo antes de publicarse.'],
              ].map(([t, d]) => (
                <li key={t} className="flex items-start gap-3">{dot}<span><strong style={{ color: '#111' }}>{t}:</strong> {d}</span></li>
              ))}
            </ul>
            <p className="mt-4">Los perfiles se revisan antes de publicarse: no aparece cualquiera.</p>
          </section>

          <section id="solicitudes" className="glass-panel p-6 md:p-8" style={panel}>
            <h2 className="text-lg font-black mb-4" style={{ color: '#111' }}>2. Cómo funcionan las solicitudes y los presupuestos</h2>
            <ol className="space-y-3 list-decimal pl-5">
              <li>Eliges a un profesional y pulsas <strong style={{ color: '#111' }}>Contactar</strong>, o rellenas una solicitud con la fecha, el lugar y el tipo de evento. El teléfono es opcional.</li>
              <li>La solicitud llega a los profesionales de ese servicio que están a menos de 150 km de tu evento.</li>
              <li>Los que estén disponibles pulsan <strong style={{ color: '#111' }}>Me interesa</strong> y te escriben por el chat.</li>
              <li>En el chat habláis de precio y detalles. Cuando os ponéis de acuerdo, uno pulsa <strong style={{ color: '#111' }}>Proponer acuerdo</strong> y, si el otro acepta, quedáis <strong style={{ color: '#111' }}>Conectados</strong>.</li>
            </ol>
            <p className="mt-4">En cada ficha ves el precio orientativo antes de escribir.</p>
          </section>

          <section id="costes" className="glass-panel p-6 md:p-8" style={panel}>
            <h2 className="text-lg font-black mb-4" style={{ color: '#111' }}>3. Cuánto cuesta</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">{dot}<span><strong style={{ color: '#111' }}>Si contratas:</strong> XPEAK no te cobra por buscar, enviar solicitudes ni hablar con profesionales.</span></li>
              <li className="flex items-start gap-3">{dot}<span><strong style={{ color: '#111' }}>Sin comisión sobre el precio:</strong> lo que pactas con el profesional se lo pagas directamente a él. XPEAK no se queda con ningún porcentaje.</span></li>
              <li className="flex items-start gap-3">{dot}<span><strong style={{ color: '#111' }}>Si eres profesional:</strong> pagas una suscripción mensual, Profesional (6,99 €) o Premium (14,99 €). Con Premium las solicitudes te llegan antes y tu ficha sale primero. <Link to="/precios" className="font-bold" style={{ color: '#8B6A00' }}>Ver precios</Link></span></li>
            </ul>
          </section>

          <section id="preguntas" className="glass-panel p-6 md:p-8" style={panel}>
            <h2 className="text-lg font-black mb-4" style={{ color: '#111' }}>Preguntas frecuentes</h2>
            <div className="space-y-4">
              {FAQS.map(f => (
                <div key={f.q}>
                  <h3 className="font-bold" style={{ color: '#111' }}>{f.q}</h3>
                  <p className="mt-1">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <Link to="/descubrir" className="px-5 py-3 rounded-full text-sm font-bold" style={{ background: '#D4AF37', color: '#111' }}>Ver profesionales</Link>
            <Link to="/sobre-nosotros" className="px-5 py-3 rounded-full text-sm font-bold" style={{ border: '1px solid rgba(122,98,22,0.3)', color: '#8B6A00' }}>Sobre XPEAK</Link>
          </div>
        </div>
      </main>

      <LegalFooter />
    </div>
  );
};

export default ComoFunciona;
