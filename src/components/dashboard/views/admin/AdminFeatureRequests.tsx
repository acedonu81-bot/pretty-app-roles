import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Radio } from 'lucide-react';

// Peticiones de funciones (9 dic 2026): lo que piden los usuarios al pulsar
// "avísame" en la subida de audio y en el escenario virtual. Antes llevaba una
// meta de 50 peticiones de directo "para activar la pasarela de pagos" y un
// aviso al abrir: la pasarela ya está activa, así que se quitó y queda el recuento.
const NOMBRE = (f: string) => {
  if (f === 'live_video') return 'Vídeo en directo';
  if (f.startsWith('audio_upload')) return 'Subir audio';
  return f;
};

interface Peticion { id: string; user_id: string; feature_name: string; created_at: string }

const AdminFeatureRequests = () => {
  const [peticiones, setPeticiones] = useState<Peticion[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supabase.from('feature_requests').select('*').order('created_at', { ascending: false }).limit(500)
      .then(({ data }) => { setPeticiones((data as Peticion[]) ?? []); setCargando(false); });
  }, []);

  const porFuncion = new Map<string, number>();
  peticiones.forEach(p => porFuncion.set(NOMBRE(p.feature_name), (porFuncion.get(NOMBRE(p.feature_name)) ?? 0) + 1));

  return (
    <section className="glass-panel p-5 mb-6">
      <h3 className="text-sm font-bold mb-1 flex items-center gap-2">
        <Radio size={14} style={{ color: '#8A6D0F' }} /> Peticiones de funciones
      </h3>
      <p className="text-xs text-muted-foreground mb-4">Lo que los usuarios piden que se active, por función.</p>
      {cargando ? (
        <p className="text-xs text-muted-foreground animate-pulse">Cargando…</p>
      ) : peticiones.length === 0 ? (
        <p className="text-xs text-muted-foreground">Sin peticiones aún.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 mb-4">
            {[...porFuncion.entries()].sort((a, b) => b[1] - a[1]).map(([nombre, n]) => (
              <div key={nombre} className="rounded-xl px-4 py-2 text-center" style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.15)' }}>
                <p className="text-2xl font-black" style={{ color: '#6b5200' }}>{n}</p>
                <p className="text-xs text-muted-foreground">{nombre}</p>
              </div>
            ))}
          </div>
          <div className="max-h-52 overflow-y-auto space-y-1.5">
            {peticiones.slice(0, 30).map(p => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg text-xs" style={{ background: 'rgba(0,0,0,0.03)' }}>
                <span className="font-mono text-muted-foreground truncate max-w-[160px]">{p.user_id}</span>
                <span className="font-bold truncate" style={{ color: '#6b5200' }}>{NOMBRE(p.feature_name)}</span>
                <span className="text-muted-foreground flex-shrink-0">{new Date(p.created_at).toLocaleDateString('es-ES')}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default AdminFeatureRequests;
