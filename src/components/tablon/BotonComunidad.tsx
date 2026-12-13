import { ArrowRight, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTablonNuevos } from '@/hooks/useTablonNuevos';

/** Acceso grande a la Comunidad, junto al título de "Explorar XPEAK". */
export default function BotonComunidad({ onNavigate }: { onNavigate?: (view: string) => void }) {
  const { user } = useAuth();
  const { nuevos } = useTablonNuevos(user?.id);
  return (
    <button type="button" onClick={() => onNavigate?.('comunidad')}
      className="group inline-flex items-center gap-2 rounded-full py-2 pl-4 pr-2 text-white transition-transform hover:scale-105 active:scale-95"
      style={{ background: 'linear-gradient(135deg,#DB2777,#7C3AED 55%,#2563EB)', boxShadow: '0 8px 22px rgba(124,58,237,0.35)' }}>
      <Users size={20} />
      <span className="font-display text-lg sm:text-xl font-black">Comunidad</span>
      {nuevos > 0 && (
        <span className="rounded-full px-2 py-0.5 text-[11px] font-extrabold motion-safe:animate-pulse" style={{ background: '#22c55e', color: '#052e12' }}>
          {nuevos} {nuevos === 1 ? 'nuevo' : 'nuevos'}
        </span>
      )}
      <span aria-hidden="true" className="grid place-items-center w-8 h-8 rounded-full bg-white" style={{ color: '#7C3AED' }}>
        <ArrowRight size={17} className="motion-safe:transition-transform group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}
