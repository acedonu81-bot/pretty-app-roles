// Aviso del mes de prueba en la portada, Precios y la página para DJs (30 dic 2026).
// Sin fecha de fin (Daniel, 30 dic 2026). En Mi plan y en el alta lo dice cada tarjeta.

import { PagoConStripe } from '@/components/PagoStripe';

const MesDePrueba = ({ onElegir, className = '' }: { onElegir: () => void; className?: string }) => {
  return (
    <section aria-label="Mes de prueba" className={`rounded-[1.75rem] p-5 md:p-7 text-center ${className}`}
      style={{ background: 'linear-gradient(135deg,#FFFDF7 0%,#ECFDF5 55%,#D1FAE5 100%)', border: '2px solid #34D399', boxShadow: '0 30px 60px -30px rgba(6,95,70,.5)' }}>
      <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: '#065f46' }}>DJs y discos móviles de Madrid, Barcelona y Andalucía</p>
      <h3 className="mt-1 text-2xl md:text-3xl font-black leading-tight" style={{ color: '#06281d' }}>Un mes de prueba, <span className="whitespace-nowrap">hoy pagas <span style={{ fontFamily: "'Inter', sans-serif" }}>0 €</span></span></h3>
      <p className="mt-2 text-sm font-semibold" style={{ color: '#14532d' }}>
        En Profesional o en Premium. Pones la tarjeta y a los 30 días empieza la cuota: 6,99 € o 14,99 € al mes. Si cancelas antes, no se cobra nada.
      </p>
      <button type="button" onClick={onElegir}
        className="mt-5 w-full max-w-sm rounded-full py-3.5 font-bold transition-all duration-150 hover:brightness-110 active:translate-y-px"
        style={{ background: '#065f46', color: '#ECFDF5', boxShadow: '0 12px 22px -8px rgba(6,95,70,.8)' }}>
        Empezar mi mes de prueba
      </button>
      <div className="mt-3 flex justify-center"><PagoConStripe /></div>
      <p className="mt-2 text-xs" style={{ color: '#14532d' }}>IVA incluido. Solo si nunca has tenido un plan.</p>
    </section>
  );
};

export default MesDePrueba;
