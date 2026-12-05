import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';

/**
 * Botón fijo abajo en el móvil (5 dic 2026, auditoría de las páginas de Google Ads).
 * En /cumpleanos/contratar-dj había 12.600 px sin un solo botón de pedir entre el de
 * arriba y el siguiente, y en /contratar-dj/madrid 17.000: quien bajaba a mirar DJs se
 * quedaba sin forma de pedir. Sale al pasar la cabecera (donde ya está el botón grande)
 * y solo en pantallas pequeñas. La página debe dejar sitio abajo (pb-24 en móvil).
 */
export default function BarraPedirMovil({ texto, onPedir }: { texto: string; onPedir: () => void }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const mirar = () => setVisible(window.scrollY > 450);
    mirar();
    window.addEventListener('scroll', mirar, { passive: true });
    return () => window.removeEventListener('scroll', mirar);
  }, []);
  return (
    <div aria-hidden={!visible}
      className="sm:hidden fixed inset-x-0 bottom-0 z-[60] px-4 pt-3 transition-transform duration-200"
      style={{
        background: 'rgba(255,255,255,0.97)', boxShadow: '0 -8px 20px -12px rgba(0,0,0,0.35)',
        paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)',
        transform: visible ? 'translateY(0)' : 'translateY(110%)',
      }}>
      <button type="button" onClick={onPedir} tabIndex={visible ? 0 : -1}
        className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-black text-base"
        style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
        <Zap size={16} /> {texto}
      </button>
      <p className="text-center text-[0.72rem] mt-1.5 font-semibold" style={{ color: '#4b5563' }}>
        Gratis y sin compromiso · Te contestan los DJs con la fecha libre
      </p>
    </div>
  );
}
