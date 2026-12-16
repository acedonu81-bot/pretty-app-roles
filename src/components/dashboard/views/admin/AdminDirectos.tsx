import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useDirectoAhora, type DirectoActivo } from '@/hooks/useDirectoAhora';
import { horaDirecto } from '@/lib/directo';
import PildoraDirecto from '@/components/directo/PildoraDirecto';

interface RegaloPendiente { profile_id: string; user_id: string; display_name: string | null; total: number }
interface Apunte { id: string; semana: string; puntos: number; anulado: boolean; created_at: string }
type ResultadoRegalo = 'premium_aplicado' | 'ya_premium_aplicar_en_stripe' | 'descuento_anual';
type RespuestaRpc<T> = { data: T | null; error: { message: string } | null };
// Las funciones rpc nuevas aún no están en los tipos generados: cast estrecho a una firma mínima.
type RpcSinTipos = <T>(nombre: string, args?: Record<string, unknown>) => PromiseLike<RespuestaRpc<T>>;
const rpc = ((nombre: string, args?: Record<string, unknown>) =>
  (supabase.rpc as unknown as (n: string, a?: Record<string, unknown>) => PromiseLike<unknown>)(nombre, args)) as RpcSinTipos;

const AVISO_REGALO: Record<ResultadoRegalo, string> = {
  premium_aplicado: 'Hecho: se han aplicado 2 meses de Premium. Se revierte solo al acabar.',
  ya_premium_aplicar_en_stripe: 'Ya era Premium: aplica los 2 meses a mano en Stripe. La insignia ya está puesta.',
  descuento_anual: 'Segundo regalo: aplica a mano el descuento del plan anual en Stripe.',
};

/** Directos encendidos (con botón para apagarlos) y regalos de 1000 puntos pendientes de entregar. */
export default function AdminDirectos() {
  const { directos, recargar } = useDirectoAhora(undefined, 30_000);
  const [apagando, setApagando] = useState<string | null>(null);
  const [pendientes, setPendientes] = useState<RegaloPendiente[]>([]);
  const [entregando, setEntregando] = useState<string | null>(null);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [apuntes, setApuntes] = useState<Apunte[]>([]);

  const cargarApuntes = async (userId: string) => {
    const { data, error } = await rpc<Apunte[]>('admin_apuntes_directo', { p_user: userId });
    if (error) { toast.error('No se pudieron cargar los apuntes: ' + error.message); return; }
    setApuntes(data ?? []);
  };
  const alternarApuntes = async (p: RegaloPendiente) => {
    if (abierto === p.user_id) { setAbierto(null); return; }
    setAbierto(p.user_id);
    await cargarApuntes(p.user_id);
  };
  const anular = async (p: RegaloPendiente, a: Apunte) => {
    const { error } = await rpc<null>('admin_anular_puntos', { p_apunte: a.id });
    if (error) { toast.error('No se pudo anular: ' + error.message); return; }
    toast.success('Apunte anulado. Esa semana no vuelve a puntuar.');
    await cargarApuntes(p.user_id);
    await cargarPendientes();
  };

  const cargarPendientes = useCallback(async () => {
    const { data, error } = await rpc<RegaloPendiente[]>('admin_regalos_pendientes');
    if (!error) setPendientes(data ?? []);
  }, []);
  useEffect(() => { void cargarPendientes(); }, [cargarPendientes]);

  const apagar = async (d: DirectoActivo) => {
    setApagando(d.id);
    const { error } = await rpc<null>('admin_apagar_directo', { p_profile: d.id });
    setApagando(null);
    if (error) { toast.error('No se pudo apagar el directo: ' + error.message); return; }
    toast.success(`Directo de ${d.display_name ?? 'este profesional'} apagado.`);
    await recargar();
  };

  const entregar = async (p: RegaloPendiente) => {
    setEntregando(p.profile_id);
    const { data, error } = await rpc<ResultadoRegalo>('admin_entregar_regalo_directo', { p_profile: p.profile_id });
    setEntregando(null);
    if (error || !data) { toast.error('No se pudo entregar el regalo' + (error ? ': ' + error.message : '.')); return; }
    toast.success(AVISO_REGALO[data] ?? `Regalo entregado (${data}).`);
    await cargarPendientes();
  };

  if (directos.length === 0 && pendientes.length === 0) return null;
  return (
    <section aria-label="Directos y regalos" className="rounded-2xl p-4 mb-6 flex flex-col gap-3" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.45)' }}>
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
      {pendientes.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="font-black text-sm" style={{ color: '#1a1208' }}>Regalos pendientes</h3>
          {pendientes.map(p => (
            <div key={p.profile_id} className="flex items-center gap-3 flex-wrap">
              <span className="min-w-0 flex-1">
                <a href={`/p/${p.user_id}`} target="_blank" rel="noopener noreferrer" className="block font-bold text-sm truncate" style={{ color: '#1a1208' }}>{p.display_name ?? 'Profesional'}</a>
                <span className="block text-xs" style={{ color: '#4a3f2a' }}>{p.total} puntos</span>
              </span>
              <button type="button" onClick={() => alternarApuntes(p)}
                className="font-bold text-xs px-3 py-2 rounded-xl" style={{ border: '1px solid rgba(26,18,8,0.3)', color: '#1a1208' }}>
                {abierto === p.user_id ? 'Ocultar apuntes' : 'Ver apuntes'}
              </button>
              <button type="button" onClick={() => entregar(p)} disabled={entregando === p.profile_id}
                className="font-black text-sm px-4 py-2.5 rounded-xl disabled:opacity-60" style={{ background: '#D4AF37', color: '#1a1208' }}>
                Entregar regalo
              </button>
              {abierto === p.user_id && (
                <ul className="basis-full flex flex-col gap-1 text-xs" style={{ color: '#4a3f2a' }}>
                  {apuntes.map(a => (
                    <li key={a.id} className="flex items-center gap-2">
                      <span className="flex-1">{`Semana ${a.semana} · ${a.puntos} puntos${a.anulado ? ' · anulado' : ''}`}</span>
                      {!a.anulado && (
                        <button type="button" onClick={() => anular(p, a)} className="font-bold px-2 py-1 rounded-lg" style={{ background: '#fee2e2', color: '#991b1b' }}>Anular</button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
