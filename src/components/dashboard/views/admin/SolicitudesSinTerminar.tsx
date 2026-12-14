// Formularios de solicitud que no han acabado en solicitud (14 dic 2026): a medias o
// enviados sin pulsar el botón del correo. Para escribirles a mano.
import { useEffect, useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

type Fila = {
  id: string; updated_at: string; enviado: boolean; service: string | null; event_type: string | null;
  event_date: string | null; location: string | null; name: string | null; email: string | null; phone: string | null;
};

const dia = (f: string | null) => (f && /^\d{4}-\d{2}-\d{2}$/.test(f) ? f.split('-').reverse().join('/') : '');
const cuando = (f: string) => new Date(f).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function SolicitudesSinTerminar() {
  const [filas, setFilas] = useState<Fila[] | null>(null);
  useEffect(() => {
    const sb = supabase as unknown as { rpc: (fn: string) => Promise<{ data: unknown; error: unknown }> };
    sb.rpc('panel_solicitudes_sin_terminar').then(r => { if (!r.error) setFilas((r.data as Fila[]) ?? []); });
  }, []);
  if (!filas) return null;

  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.25)' }}>
      <p className="text-sm font-black" style={{ color: '#0a0908' }}>Solicitudes sin terminar ({filas.length})</p>
      <p className="text-xs mb-2" style={{ color: '#4b5563' }}>Escribieron en el formulario y no llegaron a pedir. Los últimos 90 días.</p>
      {filas.length === 0 ? (
        <p className="text-xs" style={{ color: '#4b5563' }}>Ninguna por ahora.</p>
      ) : filas.map(f => (
        <div key={f.id} className="py-2.5 border-t text-xs" style={{ borderColor: 'rgba(10,9,8,0.06)', color: '#0a0908' }}>
          <p className="font-bold">
            {f.name || 'Sin nombre'}
            <span className="ml-2 font-bold" style={{ color: f.enviado ? '#B45309' : '#4b5563' }}>
              {f.enviado ? 'Enviada, sin confirmar el correo' : 'No le dio a enviar'}
            </span>
          </p>
          <p style={{ color: '#4b5563' }}>
            {[f.service, f.event_type !== 'Otro' && f.event_type, dia(f.event_date), f.location, cuando(f.updated_at)].filter(Boolean).join(' · ')}
          </p>
          <p className="flex flex-wrap gap-x-4">
            {f.email && <a href={`mailto:${f.email}`} className="inline-flex items-center gap-1 py-1 font-bold" style={{ color: '#8B6A00' }}><Mail size={12} />{f.email}</a>}
            {f.phone && <a href={`tel:${f.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 py-1 font-bold" style={{ color: '#8B6A00' }}><Phone size={12} />{f.phone}</a>}
          </p>
        </div>
      ))}
    </div>
  );
}
