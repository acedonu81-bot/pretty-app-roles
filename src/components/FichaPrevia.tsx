import { ArrowLeft } from 'lucide-react';
import CabeceraArtistaDJ from '@/components/CabeceraArtistaDJ';
import type { PistaFicha } from '@/lib/viajeFicha';

/**
 * Primera pantalla de la ficha al llegar desde una tarjeta: foto y nombre ya puestos, con las
 * mismas medidas que la ficha de verdad, mientras llegan los datos. Antes salía "Cargando perfil…".
 */
export default function FichaPrevia({ pista, onVolver }: { pista: PistaFicha; onVolver: () => void }) {
  return (
    <div data-viaje-previa className="min-h-screen" style={{ background: '#ffffff', color: '#222' }} aria-busy="true">
      <nav className="sticky top-0 z-50 px-5 pb-3 flex items-center justify-between"
        style={{ background: 'rgba(255,255,255,0.95)', borderBottom: '1px solid rgba(0,0,0,0.07)', paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
        <button type="button" onClick={onVolver} className="flex items-center gap-2 text-sm font-bold tracking-widest uppercase" style={{ color: '#333' }}>
          <ArrowLeft size={14} /> XPEAK
        </button>
      </nav>
      {pista.dj ? (
        <CabeceraArtistaDJ nombre={pista.nombre} foto={pista.foto} banner={null} zona={null} estilos={[]} verificado={false}
          acciones={<span className="h-10 w-32 rounded-full animate-pulse" style={{ background: 'rgba(255,255,255,0.35)' }} />} />
      ) : (
        <div className="relative overflow-hidden" style={{ minHeight: 'min(80vw, 75vh)' }}>
          <div className="absolute inset-0 z-0">
            <img src={pista.foto} alt="" data-viaje="foto" className="w-full h-full object-cover" style={{ objectPosition: '50% 15%' }} />
          </div>
          <div data-viaje="velo" className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6) 70%, rgba(0,0,0,0.9) 100%)' }} />
          <div className="relative z-10 flex flex-col justify-end px-5 md:px-8 pb-8 md:pb-12" style={{ minHeight: 'min(80vw, 75vh)' }}>
            <h1 data-viaje="nombre" className="font-black tracking-tight mb-1 w-fit" style={{ fontSize: 'clamp(1.8rem, 8vw, 5rem)', lineHeight: 1.05, letterSpacing: '-0.03em', color: '#fff', textShadow: '0 2px 20px rgba(0,0,0,0.4)' }}>
              {pista.nombre}
            </h1>
          </div>
        </div>
      )}
      <div className="max-w-6xl mx-auto px-5 py-8 flex flex-col gap-4" aria-hidden="true">
        {['60%', '100%', '85%'].map(w => <div key={w} className="h-4 rounded-full animate-pulse" style={{ width: w, background: '#FBF3DD' }} />)}
      </div>
      <p className="sr-only" role="status">Cargando perfil…</p>
    </div>
  );
}
