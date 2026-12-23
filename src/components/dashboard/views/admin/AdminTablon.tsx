import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, Check, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { containsPhoneNumber } from '@/lib/contentFilter';
import { infoTipoAnuncio } from '@/lib/tablon';
import { fotoTablon } from '@/components/tablon/TarjetaAnuncio';

interface Pendiente {
  id: string; tipo: string; titulo: string; texto: string; ciudad: string; precio: string | null;
  fecha_evento: string | null; foto_path: string | null; created_at: string; autor_id: string; autor_nombre: string | null;
}

// Moderación del tablón de la Comunidad (13 dic 2026): todo anuncio pasa por aquí
// antes de salir. En los trabajos, revisar que no lleven nombre ni contacto.
export default function AdminTablon() {
  const [lista, setLista] = useState<Pendiente[] | null>(null);
  const [editado, setEditado] = useState<Record<string, { titulo: string; texto: string }>>({});

  const cargar = useCallback(async () => {
    const { data, error } = await (supabase.rpc as any)('tablon_pendientes');
    if (error) { toast.error('No se pudieron cargar los anuncios'); setLista([]); return; }
    setLista((data ?? []) as Pendiente[]);
  }, []);
  useEffect(() => { void cargar(); }, [cargar]);

  const valor = (p: Pendiente) => editado[p.id] ?? { titulo: p.titulo, texto: p.texto };
  const editar = (p: Pendiente, campo: 'titulo' | 'texto', v: string) => setEditado(e => ({ ...e, [p.id]: { ...valor(p), [campo]: v } }));

  const moderar = async (p: Pendiente, estado: 'publicado' | 'rechazado') => {
    const v = valor(p);
    const { error } = await (supabase.rpc as any)('tablon_moderar', { p_anuncio: p.id, p_estado: estado, p_titulo: v.titulo, p_texto: v.texto });
    if (error) { toast.error('No se pudo guardar'); return; }
    toast.success(estado === 'publicado' ? 'Publicado' : 'Rechazado');
    setLista(l => (l ?? []).filter(x => x.id !== p.id));
  };

  if (!lista) return <p className="text-sm animate-pulse p-4" style={{ color: '#6b7280' }}>Cargando…</p>;
  if (!lista.length) return <p className="text-sm p-4" style={{ color: '#6b7280' }}>No hay anuncios esperando revisión.</p>;

  return (
    <div className="space-y-4">
      {lista.map(p => {
        const v = valor(p);
        const info = infoTipoAnuncio(p.tipo);
        const conContacto = p.tipo === 'trabajo' && (containsPhoneNumber(`${v.titulo} ${v.texto}`) || /@\w{3,}/.test(`${v.titulo} ${v.texto}`));
        const foto = fotoTablon(p.foto_path);
        return (
          <div key={p.id} className="rounded-2xl bg-white p-4" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-extrabold uppercase rounded-full px-2.5 py-1 text-white" style={{ background: info?.color ?? '#6b7280' }}>{info?.label ?? p.tipo}</span>
              <a href={`/p/${p.autor_id}`} className="font-bold underline">{p.autor_nombre ?? 'Sin nombre'}</a>
              <span style={{ color: '#6b7280' }}>{p.ciudad}{p.precio ? ` · ${p.precio}` : ''}{p.fecha_evento ? ` · ${p.fecha_evento}` : ''}</span>
            </div>
            <input aria-label="Título" className="mt-3 w-full rounded-xl px-3 py-2 text-sm font-bold" style={{ border: '1px solid rgba(0,0,0,0.12)' }}
              value={v.titulo} onChange={e => editar(p, 'titulo', e.target.value)} />
            <textarea aria-label="Texto" className="mt-2 w-full h-20 rounded-xl px-3 py-2 text-sm" style={{ border: '1px solid rgba(0,0,0,0.12)' }}
              value={v.texto} onChange={e => editar(p, 'texto', e.target.value)} />
            {foto && <img src={foto} alt="" className="mt-2 max-h-48 rounded-xl" />}
            {conContacto && <p className="mt-2 flex items-center gap-1.5 text-sm font-bold" style={{ color: '#B91C1C' }}><AlertTriangle size={15} /> Este trabajo lleva contacto: quítalo antes de aprobar.</p>}
            {p.tipo === 'trabajo' && <p className="mt-1 text-xs" style={{ color: '#6b7280' }}>Sin plan no se ve quién lo pide: comprueba que el texto no lleve su nombre.</p>}
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => moderar(p, 'publicado')} className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-extrabold text-white" style={{ background: '#059669' }}><Check size={15} />Aprobar</button>
              <button type="button" onClick={() => moderar(p, 'rechazado')} className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-extrabold" style={{ background: '#FEE2E2', color: '#B91C1C' }}><X size={15} />Rechazar</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
