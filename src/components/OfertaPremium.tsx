// Oferta de Premium en Mi plan y en Precios, con cuenta atrás hasta el final (25 dic 2026).
// Al terminar el plazo desaparece sola, también con la pantalla abierta.
import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { restanteOferta } from '@/lib/ofertaPremium';

const dos = (n: number) => String(n).padStart(2, '0');

const OfertaPremium = ({ onElegir, abriendo = false, fundador = false, className = '' }: { onElegir: () => void; abriendo?: boolean; fundador?: boolean; className?: string }) => {
  const [resto, setResto] = useState(() => restanteOferta());
  useEffect(() => {
    const t = setInterval(() => setResto(restanteOferta()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!resto) return null;
  const casillas: [number | string, string][] = [
    [resto.dias, resto.dias === 1 ? 'día' : 'días'],
    [dos(resto.horas), 'horas'],
    [dos(resto.minutos), 'min'],
    [dos(resto.segundos), 'seg'],
  ];
  return (
    <section aria-label="Oferta de Premium" className={`rounded-[1.75rem] p-5 md:p-7 text-center ${className}`}
      style={{ background: 'linear-gradient(135deg,#FFFDF7 0%,#EFF6FF 55%,#DBEAFE 100%)', border: '2px solid #60A5FA', boxShadow: '0 30px 60px -26px rgba(30,58,138,.55)' }}>
      <p className="text-[11px] font-extrabold uppercase tracking-widest" style={{ color: '#1d4ed8' }}>{fundador ? 'Para ti, que eres fundador' : 'Oferta de bienvenida'}</p>
      <h3 className="mt-1 text-2xl md:text-3xl font-black leading-tight" style={{ color: '#0b1f44' }}>Premium 2 meses <span className="whitespace-nowrap">por 6,99 €</span></h3>
      <p className="mt-1 text-sm font-semibold" style={{ color: '#1e3a6e' }}>Después 14,99 €/mes. Cancela cuando quieras{fundador ? ' y sigues con tu Profesional de fundador' : ''}.</p>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold" style={{ color: '#1e3a6e' }}>
        <Timer size={14} /> La oferta termina en
      </p>
      <div role="timer" className="mt-2 flex justify-center gap-2">
        {casillas.map(([n, t]) => (
          <div key={t} className="w-16 md:w-20 rounded-2xl py-2" style={{ background: '#FFFFFF', border: '1px solid rgba(96,165,250,.6)' }}>
            <span className="block text-2xl md:text-3xl font-black tabular-nums leading-none" style={{ color: '#0b1f44' }}>{n}</span>
            <span className="block mt-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#4b6aa8' }}>{t}</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={onElegir} disabled={abriendo}
        className="mt-5 w-full max-w-sm rounded-full py-3.5 font-bold transition-all duration-150 hover:brightness-110 active:translate-y-px disabled:opacity-60"
        style={{ background: '#1e3a8a', color: '#EFF6FF', boxShadow: '0 12px 22px -8px rgba(30,58,138,.8)' }}>
        {abriendo ? 'Abriendo el pago…' : 'Quiero Premium por 6,99 €'}
      </button>
      <p className="mt-2 text-xs" style={{ color: '#4b6aa8' }}>IVA incluido. Solo en tu primera suscripción. Hasta el 31 de enero de 2027 a las 23:59.</p>
    </section>
  );
};

export default OfertaPremium;
