import { BotonPedir } from './PedirPortada';
import { CalendarDays, MessageCircle, Handshake, ArrowRight } from 'lucide-react';

const PASOS = [
  { Icono: CalendarDays, titulo: 'Cuentas tu fiesta', texto: 'Fecha, ciudad y qué necesitas.' },
  { Icono: MessageCircle, titulo: 'Te escriben', texto: 'Profesionales cercanos con la fecha libre, por el chat.' },
  { Icono: Handshake, titulo: 'Tú eliges', texto: 'Habláis del precio y lo cerráis entre vosotros.' },
];

/**
 * Cómo funciona, en tres pasos (Daniel, 31 dic 2026): dentro del recuadro de Navidad, bajo «Pedir
 * presupuesto». En el móvil solo los títulos, para no bajar más la fila de DJs.
 */
export const Pasos = ({ className = '' }: { className?: string }) => (
  <ol aria-label="Cómo funciona" className={`grid grid-cols-3 gap-2.5 md:gap-7 text-left ${className}`}>
    {PASOS.map(({ Icono, titulo, texto }, i) => (
      <li key={titulo} className="pt-2.5 md:pt-4" style={{ borderTop: '1px solid rgba(243,215,122,0.5)' }}>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-1.5 md:gap-2.5">
          <Icono strokeWidth={1.7} aria-hidden="true" className="w-[22px] h-[22px] md:w-[26px] md:h-[26px] shrink-0" style={{ color: '#F3D77A' }} />
          <p className="text-[13.5px] md:text-lg font-extrabold leading-tight" style={{ color: '#fff', textShadow: '0 1px 8px rgba(0,0,0,0.8)' }}>{i + 1}. {titulo}</p>
        </div>
        <p className="hidden md:block mt-1.5 ml-9 text-[15px] leading-snug" style={{ color: 'rgba(255,255,255,0.88)', textShadow: '0 1px 8px rgba(0,0,0,0.8)' }}>{texto}</p>
      </li>
    ))}
  </ol>
);

/** Los mismos pasos en franja propia: cuando se apaga el recuadro de Navidad (7 ene). */
export const FranjaPasos = ({ onPedir }: { onPedir: () => void }) => (
  <section aria-labelledby="pasos-portada" className="max-w-[1200px] mx-auto px-5 md:px-8 text-left">
    <div className="flex items-end justify-between gap-3 mb-2.5 md:mb-4">
      <h2 id="pasos-portada" className="text-[17px] whitespace-nowrap md:text-3xl font-black tracking-tight" style={{ color: '#fff', textShadow: '0 2px 14px rgba(0,0,0,0.6)' }}>
        Cómo funciona
      </h2>
      <a href="/como-funciona" className="inline-flex items-center gap-1 py-2 text-sm font-bold whitespace-nowrap" style={{ color: '#F3D77A' }}>
        Ver más <ArrowRight size={15} aria-hidden="true" />
      </a>
    </div>
    <Pasos />
    <div className="mt-5 md:mt-7 text-center"><BotonPedir onPedir={onPedir} sitio="pasos" /></div>
  </section>
);
