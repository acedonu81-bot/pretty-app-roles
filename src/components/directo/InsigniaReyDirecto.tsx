import { Crown } from 'lucide-react';

/** Insignia de la ficha pública: la gana quien reclama el regalo de 1000 puntos de directo. */
export default function InsigniaReyDirecto({ rey }: { rey?: boolean | null }) {
  if (!rey) return null;
  return (
    <span className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full"
      style={{ background: '#1a1208', color: '#F3D77A', border: '1px solid rgba(212,175,55,0.7)' }}>
      <Crown size={12} aria-hidden="true" /> Rey del directo
    </span>
  );
}
