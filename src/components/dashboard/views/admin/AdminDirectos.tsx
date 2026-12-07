import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useDirectoAhora, type DirectoActivo } from '@/hooks/useDirectoAhora';
import { horaDirecto } from '@/lib/directo';
import PildoraDirecto from '@/components/directo/PildoraDirecto';

/** Quién está en directo ahora y botón para apagarlo. Sin directos no pinta nada. */
export default function AdminDirectos() {
  const { directos, recargar } = useDirectoAhora(undefined, 30_000);
  const [apagando, setApagando] = useState<string | null>(null);

  const apagar = async (d: DirectoActivo) => {
    setApagando(d.id);
    const { data, error } = await (supabase.from('profiles') as any)
      .update({ is_live: false, live_started_at: null })
      .eq('id', d.id).select('id');
    setApagando(null);
    // Sin permiso, la base de datos no da error: simplemente no cambia ninguna fila.
    if (error || !data?.length) { toast.error('No se pudo apagar el directo' + (error ? ': ' + error.message : '.')); return; }
    toast.success(`Directo de ${d.display_name ?? 'este profesional'} apagado.`);
    await recargar();
  };

  if (directos.length === 0) return null;
  return (
    <section aria-label="Directos encendidos" className="rounded-2xl p-4 mb-6 flex flex-col gap-3" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.45)' }}>
      {directos.map(d => (
        <div key={d.id} className="flex items-center gap-3 flex-wrap">
          <PildoraDirecto />
          <span className="min-w-0 flex-1">
            <a href={`/p/${d.user_id}`} target="_blank" rel="noopener noreferrer" className="block font-bold text-sm truncate" style={{ color: '#1a1208' }}>{d.display_name ?? 'Profesional'}</a>
            <span className="block text-xs" style={{ color: '#4a3f2a' }}>Desde las {horaDirecto(d.live_started_at)} · se apaga a las {horaDirecto(d.live_ends_at)}</span>
          </span>
          <button type="button" onClick={() => apagar(d)} disabled={apagando === d.id}
            className="font-black text-sm px-4 py-2.5 rounded-xl disabled:opacity-60" style={{ background: '#1a1208', color: '#fff' }}>
            Apagar directo
          </button>
        </div>
      ))}
    </section>
  );
}
