import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { euros } from '@/invitaciones/reglas';

/** Sin correo: la fiesta ya se borró y solo queda anotado que existió. */
export interface Creada {
  id: string; creada_en: string; correo: string | null; nombre: string | null; origen: string | null;
  tipo: string | null; festejado: string | null; fecha: string | null; respuestas: number;
}
interface Datos {
  pasos: Record<string, number>; ventas: number; gratis: number; cobrado: number; devuelto: number;
  productos: { conceptos: string[]; ventas: number; centimos: number }[];
  activas: number; visitas: number; respuestas: number; creadas?: Creada[];
}
const EMBUDO: [string, string][] = [['oferta_vista', 'Vieron la oferta tras su solicitud'], ['empieza', 'Empezaron una invitación'], ['llega_final', 'Llegaron al último paso']];
const INVITADOS: [string, string][] = [['compartida', 'Organizadores que la compartieron'], ['abierta', 'Personas que abrieron una invitación'], ['responde', 'Personas que respondieron'], ['cancion', 'Personas que pidieron canciones'], ['dj_enviado', 'Organizadores que las mandaron al DJ'], ['dj_abre', 'DJs que abrieron su enlace']];
const NOMBRES: Record<string, string> = { invitacion: 'Invitación' };
const tarjeta = { background: '#fff', border: '1px solid rgba(122,98,22,0.16)' };

const CABEN = 3;
const cuando = (s: string) => new Date(s).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const dia = (s: string) => new Date(`${s}T12:00:00Z`).toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', year: 'numeric' });

function Creadas({ lista }: { lista: Creada[] }) {
  const [todas, setTodas] = useState(false);
  const cabenTodas = lista.length <= CABEN;
  const visibles = todas || cabenTodas ? lista : lista.slice(0, CABEN);
  return (
    <>
      <ul className="mt-4">
        {visibles.map(c => (
          <li key={c.id} className="py-2 text-xs" style={{ borderTop: '1px solid rgba(23,19,10,0.18)' }}>
            <p className="break-words text-sm font-bold">{c.nombre || c.correo || 'Invitación ya borrada'}</p>
            {c.nombre && c.correo && <p className="break-all">{c.correo}</p>}
            {c.tipo && c.fecha && <p className="break-words">{c.tipo}{c.festejado && ` de ${c.festejado}`}, {dia(c.fecha)}</p>}
            <p>Creada el {cuando(c.creada_en)}{c.origen === 'solicitud' && ', tras pedir un profesional'}{c.respuestas > 0 && `. ${c.respuestas} ${c.respuestas === 1 ? 'respuesta' : 'respuestas'}`}</p>
          </li>
        ))}
      </ul>
      {!cabenTodas && (
        <button type="button" aria-expanded={todas} onClick={() => setTodas(v => !v)} className="min-h-[44px] w-full text-left text-sm font-bold underline underline-offset-4">
          {todas ? 'Ver menos' : `Ver más (${lista.length - visibles.length})`}
        </button>
      )}
    </>
  );
}

/** Ventas de invitaciones. El dinero sale de las compras; el resto, de la analítica propia, sin contar pruebas internas. */
export default function AdminInvitaciones() {
  const [dias, setDias] = useState(30);
  const [d, setD] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let vivo = true;
    setD(null); setError('');
    (supabase.rpc as unknown as (n: string, a: object) => PromiseLike<{ data: Datos | null; error: { message: string } | null }>)('panel_invitaciones', { p_dias: dias })
      .then(r => { if (!vivo) return; if (r.error) setError(r.error.message); else setD(r.data); });
    return () => { vivo = false; };
  }, [dias]);
  const fila = ([k, nombre]: [string, string]) => <p key={k} className="flex justify-between gap-4 py-2 text-sm"><span>{nombre}</span><b className="tabular-nums">{d?.pasos[k] ?? 0}</b></p>;
  return (
    <section style={{ color: '#17130A' }}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-black">Invitaciones</h2>
        <select aria-label="Periodo" value={dias} onChange={e => setDias(Number(e.target.value))} className="min-h-[44px] rounded-xl px-3 text-sm" style={tarjeta}>
          <option value={7}>7 días</option><option value={30}>30 días</option><option value={90}>90 días</option><option value={365}>Un año</option>
        </select>
      </div>
      {error && <p role="alert" className="text-sm">No se han podido cargar: {error}</p>}
      {!d && !error && <p role="status" className="text-sm">Cargando…</p>}
      {d && (
        <div className="grid gap-4 has-[[aria-expanded=true]]:items-start md:grid-cols-3">
          <div className="rounded-2xl p-5" style={{ background: '#FFD84D' }}>
            <p className="text-3xl font-black tabular-nums">{d.gratis}</p>
            <p className="text-sm">{d.gratis === 1 ? 'invitación creada gratis' : 'invitaciones creadas gratis'}</p>
            {d.ventas > 0 && <p className="mt-3 text-3xl font-black tabular-nums">{euros(d.cobrado - d.devuelto)}</p>}
            {d.ventas > 0 && <p className="text-sm">{d.ventas} {d.ventas === 1 ? 'venta' : 'ventas'}, con IVA{d.devuelto > 0 && `. Devuelto: ${euros(d.devuelto)}`}</p>}
            {d.productos.map(p => <p key={p.conceptos.join()} className="mt-2 text-sm">{p.conceptos.map(c => NOMBRES[c] ?? c).join(' + ')}: {p.ventas}, {euros(p.centimos)}</p>)}
            {!!d.creadas?.length && <Creadas lista={d.creadas} />}
          </div>
          <div className="rounded-2xl px-5 py-3" style={tarjeta}>
            {EMBUDO.map(fila)}
            <p className="flex justify-between gap-4 py-2 text-sm"><span>La crearon</span><b className="tabular-nums">{d.gratis + d.ventas}</b></p>
            {fila(['ahora_no', 'Dijeron «Ahora no»'])}
          </div>
          <div className="rounded-2xl px-5 py-3" style={tarjeta}>
            {INVITADOS.map(fila)}
            <p className="flex justify-between gap-4 py-2 text-sm"><span>Confirmaciones guardadas</span><b className="tabular-nums">{d.respuestas}</b></p>
            <p className="flex justify-between gap-4 py-2 text-sm"><span>Invitaciones activas ahora</span><b className="tabular-nums">{d.activas}</b></p>
          </div>
        </div>
      )}
    </section>
  );
}
