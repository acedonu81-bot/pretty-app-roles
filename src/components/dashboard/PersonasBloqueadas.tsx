import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useBloqueados } from '@/hooks/useBloqueados';
import { desbloquear } from '@/lib/denuncias';

/** Ajustes: a quién has bloqueado y cómo deshacerlo. No sale si no hay nadie. */
export default function PersonasBloqueadas({ yo }: { yo: string | undefined }) {
  const ids = useBloqueados(yo);
  const [nombres, setNombres] = useState<Record<string, string>>({});
  useEffect(() => {
    if (ids.size === 0) return;
    supabase.from('profiles').select('user_id, display_name').in('user_id', [...ids])
      .then(({ data }) => setNombres(Object.fromEntries((data ?? []).map(p => [p.user_id, p.display_name ?? '']))));
  }, [ids]);
  if (!yo || ids.size === 0) return null;
  return (
    <div className="glass-panel p-5">
      <p className="text-sm font-bold mb-3">Personas bloqueadas</p>
      <ul className="space-y-2">
        {[...ids].map(id => (
          <li key={id} className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate">{nombres[id] || 'Usuario de XPEAK'}</span>
            <button type="button" className="rounded-lg px-3 py-2 text-xs font-bold" style={{ border: '1px solid rgba(0,0,0,0.15)' }}
              onClick={async () => { if (await desbloquear(yo, id)) toast.success('Desbloqueado'); else toast.error('No se pudo desbloquear'); }}>Desbloquear</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
