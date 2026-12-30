import { useState } from 'react';
import { Check, CheckCircle } from 'lucide-react';
import { euros, horasEntre, leerPeticion } from '@/mi-fiesta/reglas';
import { ROLES_MUSICA } from '@/lib/ventajasPlan';

// Respuesta a un cliente particular (30 dic 2026): precio total, para cuántas horas y si lleva
// sonido y luces. Antes era un «desde» suelto y el cliente no sabía qué iba a pagar.

export interface Oferta { precio: number; horas: number | null; incluye: string[]; nota: string }
export interface OfertaGuardada {
  precio_orientativo?: number | null; precio_total?: boolean | null; precio_horas?: number | null;
  incluye?: string[] | null; professional_note?: string | null;
}

// Entero entre 1 y 100.000 (lo mismo que comprueba la base de datos).
export const precioValido = (v?: string): number | undefined => {
  const n = Math.round(Number(String(v ?? '').replace(',', '.')));
  return Number.isFinite(n) && n >= 1 && n <= 100000 ? n : undefined;
};
/** null: sin decir. undefined: mal escrito. Medias horas, entre 0,5 y 24. */
export const horasValidas = (v: string): number | null | undefined => {
  if (!v.trim()) return null;
  const n = Math.round(Number(v.replace(',', '.')) * 2) / 2;
  return Number.isFinite(n) && n >= 0.5 && n <= 24 ? n : undefined;
};

/** «300 € por 4 horas, con sonido y luces», para que vea lo mismo que verá el cliente. */
export function resumenOferta(o: OfertaGuardada): string {
  const p = euros(Number(o.precio_orientativo));
  const horas = Number(o.precio_horas) || null;
  const trae = o.incluye?.length ? `, con ${o.incluye.join(' y ')}` : '';
  return `${o.precio_total ? (horas ? `${p} € por ${euros(horas)} ${horas === 1 ? 'hora' : 'horas'}` : `${p} € en total`) : `Desde ${p} €`}${trae}`;
}

const EXTRAS = [['sonido', 'Llevo el sonido'], ['luces', 'Llevo luces']] as const;

interface Props {
  descripcion: string | null; rol: string | null; precioFicha: string; guardada?: OfertaGuardada;
  ocupado: boolean; boton: string; onEnviar: (o: Oferta) => void; onCancelar?: () => void;
}

const OfertaParticular = ({ descripcion, rol, precioFicha, guardada, ocupado, boton, onEnviar, onCancelar }: Props) => {
  const { horario } = leerPeticion(descripcion);
  const horasPedidas = horasEntre(horario);
  const g = guardada;
  const [precio, setPrecio] = useState(g?.precio_orientativo ? String(Math.round(Number(g.precio_orientativo))) : precioFicha);
  const [horas, setHoras] = useState(String(g?.precio_horas ?? horasPedidas ?? '').replace('.', ','));
  const [incluye, setIncluye] = useState<string[]>(g?.incluye ?? []);
  const [nota, setNota] = useState(g?.professional_note ?? '');
  const p = precioValido(precio), h = horasValidas(horas);
  const caja = { border: '1px solid rgba(0,0,0,0.15)', background: '#fff', color: '#374151' };

  return (
    <div className="mt-2 rounded-xl p-3" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.45)' }}>
      <div className="flex gap-2">
        <label className="flex-1 min-w-0 text-xs font-bold" style={{ color: '#5c4a0c' }}>
          Precio total
          <span className="mt-1 flex items-center px-3 rounded-lg" style={{ ...caja, ...(p ? {} : { borderColor: '#D4AF37' }) }}>
            <input type="number" inputMode="numeric" min={1} max={100000} value={precio} onChange={e => setPrecio(e.target.value)}
              className="w-full min-w-0 py-2.5 text-base font-bold bg-transparent outline-none" />€
          </span>
        </label>
        <label className="w-28 flex-shrink-0 text-xs font-bold" style={{ color: '#5c4a0c' }}>
          Para
          <span className="mt-1 flex items-center px-3 rounded-lg font-normal" style={{ ...caja, ...(h === undefined ? { borderColor: '#ff5f56' } : {}) }}>
            <input type="text" inputMode="decimal" value={horas} onChange={e => setHoras(e.target.value)} aria-label="Horas que cubre el precio"
              className="w-full min-w-0 py-2.5 text-base font-bold bg-transparent outline-none" />horas
          </span>
        </label>
      </div>
      {horasPedidas && <p className="text-xs mt-1.5" style={{ color: '#5c4a0c' }}>Pide {horario.charAt(0).toLowerCase() + horario.slice(1)}: {euros(horasPedidas)} {horasPedidas === 1 ? 'hora' : 'horas'}.</p>}
      {ROLES_MUSICA.includes(rol ?? '') && (
        <div className="flex flex-wrap gap-2 mt-2.5">
          {EXTRAS.map(([k, texto]) => {
            const on = incluye.includes(k);
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => setIncluye(l => EXTRAS.map(x => x[0]).filter(x => (x === k ? !on : l.includes(x))))}
                className="flex items-center gap-1.5 px-3 rounded-lg text-xs font-bold" style={{ minHeight: 40, ...caja, ...(on ? { background: '#EAF5F0', borderColor: '#1f4d3b', color: '#1f4d3b' } : {}) }}>
                <Check size={13} style={{ opacity: on ? 1 : 0.25 }} /> {texto}
              </button>
            );
          })}
        </div>
      )}
      <input type="text" maxLength={140} placeholder="Algo más que deba saber (opcional)" value={nota} onChange={e => setNota(e.target.value)}
        aria-label="Algo más que deba saber el cliente, opcional" className="w-full mt-2.5 px-3 py-2.5 rounded-lg text-sm outline-none" style={caja} />
      <div className="flex gap-2 mt-2.5">
        <button type="button" disabled={ocupado || !p || h === undefined}
          onClick={() => p && h !== undefined && onEnviar({ precio: p, horas: h, incluye: ROLES_MUSICA.includes(rol ?? '') ? incluye : [], nota: nota.trim().slice(0, 140) })}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg text-sm font-black disabled:opacity-50"
          style={{ minHeight: 46, background: '#16a34a', color: '#fff' }}>
          <CheckCircle size={15} /> {ocupado ? '…' : boton}
        </button>
        {onCancelar && <button type="button" onClick={onCancelar} className="px-4 rounded-lg text-xs font-bold" style={caja}>Dejarlo</button>}
      </div>
      <p className="text-xs mt-2" style={{ color: '#5c4a0c' }}>
        El cliente compara tu precio con el de los demás y elige con un toque.
      </p>
    </div>
  );
};

export default OfertaParticular;
