// Formularios de solicitud que no han acabado en solicitud (14 dic 2026): a medias o
// enviados sin pulsar el botón del correo. Para escribirles a mano.
// 22 dic 2026: con de dónde vino, en qué paso lo dejó y si parece un profesional mirando.
import { useEffect, useState } from 'react';
import { ChevronDown, Mail, Phone } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export type Fila = {
  id: string; updated_at: string; enviado: boolean; service: string | null; event_type: string | null;
  event_date: string | null; location: string | null; name: string | null; email: string | null; phone: string | null;
  origen: string | null; entrada: string | null; ads: boolean; paso: number | null; senal: string | null;
};

const dia = (f: string | null) => (f && /^\d{4}-\d{2}-\d{2}$/.test(f) ? f.split('-').reverse().join('/') : '');
const cuando = (f: string) => new Date(f).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const SENAL: Record<string, string> = {
  para_djs: 'pasó por la página para DJs',
  ofrece: 'fue a registrarse para ofrecer sus servicios',
  foro: 'viene de Hispasonic, un foro de músicos',
};

export function deDonde(f: Pick<Fila, 'origen' | 'entrada' | 'ads'>): string {
  const h = (f.origen ?? '').replace(/^www\./, '');
  const sitio = f.ads ? 'un anuncio' : !h || h.endsWith('xpeak.es') ? '' : /^google\./.test(h) ? 'Google' : h;
  const pagina = !f.entrada ? '' : f.entrada === '/' ? 'la portada' : f.entrada;
  if (!sitio && !pagina) return 'No se sabe de dónde vino';
  if (!sitio) return `Entró directo por ${pagina}`;
  return `Vino de ${sitio}${pagina ? ` y entró por ${pagina}` : ''}`;
}

export function dondeLoDejo(f: Pick<Fila, 'enviado' | 'paso' | 'name' | 'email' | 'phone'>): string {
  if (f.enviado) return 'Enviada, sin confirmar el correo';
  if (f.name || f.email || f.phone) return 'Empezó a dejar sus datos y no envió';
  if (f.paso === 2) return 'Paso 2: no dejó sus datos';
  if (f.paso === 1) return 'Paso 1: no llegó a los datos';
  return 'No le dio a enviar';
}

export default function SolicitudesSinTerminar() {
  const [filas, setFilas] = useState<Fila[] | null>(null);
  // Plegado al entrar (30 dic 2026): la lista se comía la página.
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    const sb = supabase as unknown as { rpc: (fn: string) => Promise<{ data: unknown; error: unknown }> };
    sb.rpc('panel_solicitudes_sin_terminar_visita').then(r => { if (!r.error) setFilas((r.data as Fila[]) ?? []); });
  }, []);
  if (!filas) return null;
  const profesionales = filas.filter(f => f.senal).length;

  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.25)' }}>
      <button type="button" aria-expanded={abierto} onClick={() => setAbierto(a => !a)}
        className="flex w-full items-center gap-2 text-left text-sm font-black" style={{ color: '#0a0908' }}>
        Solicitudes sin terminar ({filas.length})
        <ChevronDown size={16} className="ml-auto transition-transform" style={{ color: '#4b5563', transform: abierto ? 'rotate(180deg)' : undefined }} />
      </button>
      {abierto && (<>
      <p className="text-xs my-2" style={{ color: '#4b5563' }}>
        Escribieron en el formulario y no llegaron a pedir. Los últimos 90 días.
        {profesionales > 0 && ` ${profesionales} ${profesionales === 1 ? 'parece un profesional' : 'parecen profesionales'} mirando, no clientes.`}
      </p>
      {filas.length === 0 ? (
        <p className="text-xs" style={{ color: '#4b5563' }}>Ninguna por ahora.</p>
      ) : filas.map(f => (
        <div key={f.id} className="py-2.5 border-t text-xs" style={{ borderColor: 'rgba(10,9,8,0.06)', color: '#0a0908' }}>
          <p className="font-bold">
            {f.name || 'Sin nombre'}
            <span className="ml-2 font-bold" style={{ color: f.enviado ? '#B45309' : '#4b5563' }}>{dondeLoDejo(f)}</span>
          </p>
          <p style={{ color: '#4b5563' }}>
            {[f.service, f.event_type !== 'Otro' && f.event_type, dia(f.event_date), f.location, cuando(f.updated_at)].filter(Boolean).join(' · ')}
          </p>
          <p className="break-words" style={{ color: '#4b5563' }}>{deDonde(f)}</p>
          {f.senal && (
            <p className="font-bold" style={{ color: '#2563EB' }}>Parece un profesional: {SENAL[f.senal] ?? 'por su recorrido en la web'}</p>
          )}
          <p className="flex flex-wrap gap-x-4">
            {f.email && <a href={`mailto:${f.email}`} className="inline-flex items-center gap-1 py-1 font-bold" style={{ color: '#8B6A00' }}><Mail size={12} />{f.email}</a>}
            {f.phone && <a href={`tel:${f.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 py-1 font-bold" style={{ color: '#8B6A00' }}><Phone size={12} />{f.phone}</a>}
          </p>
        </div>
      ))}
      </>)}
    </div>
  );
}
