import { PrivacidadContent } from '@/components/dashboard/views/legalContent/PrivacidadContent';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import AmbientBackground from '@/components/AmbientBackground';
import LegalFooter from '@/components/LegalFooter';

const Privacidad = () => {
  return (
    <div className="min-h-screen flex flex-col overflow-hidden relative" style={{ background: '#FFFFFF' }}>
      <Helmet>
        <title>Política de Privacidad | XPEAK</title>
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href="https://xpeak.es/privacidad" />
      </Helmet>
      <AmbientBackground />

      <div className="flex-1 z-10 w-full min-w-0 max-w-3xl mx-auto px-4 py-12">
        <Link to="/" className="inline-block mb-6 text-xs font-bold transition-colors" style={{ color: '#8B6A00' }}>
          ← Volver al inicio
        </Link>

        <h1 className="text-3xl font-bold mb-2">
          🔐 Política de <span className="text-gradient">Privacidad</span>
        </h1>
        <p className="text-xs mb-8" style={{ color: '#333' }}>Última actualización: 28 de diciembre de 2026</p>

        <PrivacidadContent />
      </div>

      <LegalFooter />
    </div>
  );
};

export default Privacidad;
