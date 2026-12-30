import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import FooterPublic from '@/components/FooterPublic';
import ComunidadTablon from '@/components/tablon/ComunidadTablon';

// Página pública del tablón (13 dic 2026): se ve sin registrarse; para publicar,
// contestar, dar me gusta o apuntarse a un evento hace falta cuenta.
export default function Comunidad() {
  return (
    <div className="min-h-screen" style={{ background: '#F3EDE1' }}>
      <Helmet>
        <title>Comunidad XPEAK: trabajos, colaboraciones, equipo y eventos</title>
        <meta name="description" content="El tablón de la gente de los eventos: trabajos, colaboraciones entre profesionales, equipo y material en venta o alquiler, y eventos de este finde." />
        <link rel="canonical" href="https://xpeak.es/comunidad" />
      </Helmet>
      <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-6xl mx-auto">
        <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>X<span style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>PEAK</span></a>
        <Link to="/auth" className="text-xs font-extrabold rounded-full px-4 py-2" style={{ background: '#D4AF37', color: '#111' }}>Entrar</Link>
      </nav>
      <main className="max-w-6xl mx-auto px-3 sm:px-4 pb-28">
        <h1 className="font-display text-3xl sm:text-4xl font-black text-center mt-2" style={{ color: '#111' }}>Comunidad <span style={{ background: 'linear-gradient(transparent 62%, #F5D76E 0)' }}>XPEAK</span></h1>
        <p className="text-center text-sm mt-1 mb-5" style={{ color: '#4b5563' }}>Trabajos, colaboraciones, equipo y eventos de la gente del sector.</p>
        <ComunidadTablon />
      </main>
      <FooterPublic />
    </div>
  );
}
