import { useState } from 'react';
import { Eye } from 'lucide-react';
import { useVerComo, type NivelSimulado } from '@/hooks/useVerComo';

// Selector "Ver como" (2 dic 2026): el admin elige el nivel de plan con el que quiere ver
// Movimiento reciente. Lo aplica el servidor, no esta pantalla.
const OPCIONES: Array<{ id: Exclude<NivelSimulado, null> | 'premium'; etiqueta: string }> = [
  { id: 'base', etiqueta: 'Nivel base' },
  { id: 'profesional', etiqueta: 'Profesional' },
  { id: 'premium', etiqueta: 'Premium (tu vista normal)' },
];
const NOMBRE: Record<string, string> = { base: 'Nivel base', profesional: 'Profesional' };

const AdminVerComo = ({ onAbrirMovimiento }: { onAbrirMovimiento?: () => void }) => {
  const { nivel, cargando, cambiar } = useVerComo(true);
  const [error, setError] = useState(false);
  const actual = nivel ?? 'premium';

  const elegir = async (id: (typeof OPCIONES)[number]['id']) => {
    setError(false);
    if (!(await cambiar(id))) setError(true);
  };

  return (
    <section className="mb-6 rounded-xl p-4" aria-label="Ver como"
      style={{ background: nivel ? 'rgba(37,99,235,.07)' : 'rgba(0,0,0,0.03)', border: `1px solid ${nivel ? 'rgba(37,99,235,.35)' : 'rgba(0,0,0,0.08)'}` }}>
      <div className="mb-2 flex items-center gap-2 text-sm font-bold" style={{ color: '#0a0908' }}>
        <Eye size={15} aria-hidden /> Ver como
      </div>
      <div className="flex flex-wrap gap-2">
        {OPCIONES.map(o => (
          <button key={o.id} type="button" disabled={cargando} aria-pressed={actual === o.id} onClick={() => void elegir(o.id)}
            className="rounded-full px-3.5 py-1.5 text-[13px] font-bold transition disabled:opacity-50"
            style={actual === o.id ? { background: '#0a0908', color: '#E9C766' } : { background: '#FFFDF7', color: '#5c4700', border: '1px solid rgba(212,175,55,.45)' }}>
            {o.etiqueta}
          </button>
        ))}
      </div>
      {nivel && (
        <p className="mt-2.5 text-[13px] font-semibold" style={{ color: '#1d4ed8' }}>
          Estás viendo como: {NOMBRE[nivel]}.{' '}
          {onAbrirMovimiento && <button type="button" onClick={onAbrirMovimiento} className="underline">Abrir Movimiento reciente</button>}
        </p>
      )}
      {error && <p role="alert" className="mt-2.5 text-[13px] font-semibold" style={{ color: '#b91c1c' }}>No se pudo cambiar. Inténtalo otra vez.</p>}
      <p className="mt-2.5 text-[12.5px]" style={{ color: '#7a7264' }}>
        Por ahora solo afecta a Movimiento reciente. Mientras simulas, también se ocultan los nombres de cliente que solo ves tú.
      </p>
    </section>
  );
};

export default AdminVerComo;
