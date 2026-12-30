import { Helmet } from 'react-helmet-async';
import { BadgeCheck, Gift, Zap } from 'lucide-react';
import PortadaFiesta from '@/components/PortadaFiesta';
import { Subrayado } from '@/components/CumpleVivo';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import type { ParticularRequestProps } from '@/components/ParticularRequestModal';

// xpeak.es/pedir (14 dic 2026): enlace corto que Daniel manda por el chat de
// Wallapop. Directo al formulario, sin hablar de cumpleaños: preguntan también
// por Nochevieja. La ruta /pedir es la que dice de dónde vienen.
const VENTAJAS = [
  { Icono: Gift, texto: 'Gratis y sin registro', color: '#2563EB' },
  { Icono: Zap, texto: 'Contestan rápido', color: '#D6336C' },
  { Icono: BadgeCheck, texto: 'Profesionales con experiencia', color: '#059669' },
];

export default function Pedir(props: Pick<ParticularRequestProps, 'inicial' | 'onEnviado' | 'desdeInvitacion'>) {
  return (
    <>
      <Helmet>
        <title>Pide DJ o animación gratis | XPEAK</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen" style={{ background: 'linear-gradient(180deg,#FBF3DD,#FFFDF7 55%,#EEF4FF)', color: '#111' }}>
        <PortadaFiesta>DJs y animación <Subrayado>para tu fiesta</Subrayado></PortadaFiesta>
        <div className="relative z-10 -mt-5 px-4 pb-10 flex flex-col items-center">
          <ParticularRequestModal incrustado onClose={() => {}} {...props} />
          <ul className="mt-6 space-y-2 w-full max-w-md">
            {VENTAJAS.map(({ Icono, texto, color }) => (
              <li key={texto} className="flex items-center gap-3 text-sm font-bold">
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0" style={{ background: color }}>
                  <Icono size={18} />
                </span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
