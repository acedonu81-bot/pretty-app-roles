import { useEffect, useState } from 'react';
import { Briefcase } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ROLE_ES } from '@/lib/constants';

/** Fila de actividad_reciente_panel_v2 (la misma del panel de inicio). */
interface Trabajo { tipo: string; servicio: string | null; lugar: string | null; creado: string; detalle: { fecha?: string | null } | null }

const oficio = (rol: string | null) => (!rol ? 'Profesional' : (ROLE_ES[rol] ?? rol.charAt(0).toUpperCase() + rol.slice(1)).split(' / ')[0]);
const hace = (iso: string) => {
  const d = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`;
};

const Titulo = () => (
  <h2 className="flex items-center gap-1.5 text-[14px] font-extrabold mb-1" style={{ color: '#111' }}>
    <Briefcase size={15} style={{ color: '#2563EB' }} /> Últimos trabajos pedidos
  </h2>
);
const CAJA = 'rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)]';
const BORDE = { border: '2px solid rgba(37,99,235,0.2)' };

/**
 * Lo último que han pedido clientes en XPEAK. Misma regla que el panel de
 * inicio: solo con sesión, oficio, ciudad y mes; nunca quién lo pide.
 */
export default function UltimosTrabajos({ conSesion, onRegistro }: { conSesion: boolean; onRegistro: () => void }) {
  const [trabajos, setTrabajos] = useState<Trabajo[]>([]);
  useEffect(() => {
    if (!conSesion) return;
    let vivo = true;
    (supabase.rpc as any)('actividad_reciente_panel_v2').then(({ data, error }: { data: Trabajo[] | null; error: unknown }) => {
      if (vivo && !error) setTrabajos(data ?? []);
    });
    return () => { vivo = false; };
  }, [conSesion]);

  if (!conSesion) {
    return (
      <section className={CAJA} style={BORDE}>
        <Titulo />
        <p className="text-[12.5px] mb-2" style={{ color: '#4b5563' }}>Lo que están pidiendo los clientes lo ven los profesionales con cuenta.</p>
        <button type="button" onClick={onRegistro} className="w-full rounded-full py-2.5 text-[13px] font-extrabold text-white" style={{ background: '#2563EB' }}>
          Entrar para verlos
        </button>
      </section>
    );
  }
  if (!trabajos.length) return null;

  return (
    <section className={CAJA} style={BORDE}>
      <Titulo />
      <p className="text-[11px] mb-2" style={{ color: '#888' }}>De los últimos 30 días en XPEAK</p>
      <ul>
        {trabajos.map((t, i) => (
          <li key={`${t.tipo}-${t.creado}-${i}`} className="flex items-center justify-between gap-2 py-2" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <span className="min-w-0">
              <b className="block text-[13px] truncate" style={{ color: '#111' }}>{oficio(t.servicio)}{t.lugar ? ` · ${t.lugar}` : ''}</b>
              <small className="block text-[11px]" style={{ color: '#888' }}>pedido {hace(t.creado)}</small>
            </span>
            {t.detalle?.fecha && <span className="flex-none rounded-lg px-2 py-1 text-[11px] font-extrabold" style={{ background: '#eef4ff', color: '#1d4ed8' }}>{t.detalle.fecha}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
