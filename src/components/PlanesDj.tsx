import { CheckCircle } from 'lucide-react';
import { fechaPrimerCobro } from '@/lib/mesDePrueba';
import { listaVentajas, oficiosDe, NOMBRE_PLAN, type Plan } from '@/lib/ventajasPlan';

const PRECIOS: [Plan, string][] = [['starter', '6,99'], ['business', '14,99']];
export const precioPlan = (plan: Plan) => PRECIOS.find(([p]) => p === plan)![1];

/** Las dos tarjetas de plan: las usan el alta (si se entra pagando) y la solicitud de un cliente. */
const PlanesDj = ({ roles, elegido, onElegir, conPrueba }: {
  roles: string[]; elegido: Plan; onElegir: (p: Plan) => void; conPrueba: boolean;
}) => (
  <div className="space-y-2">
    {PRECIOS.map(([plan, precio]) => {
      const activo = elegido === plan;
      const ventajas = listaVentajas(plan, oficiosDe(roles), { cobros: true }).slice(0, plan === 'starter' ? 5 : 6);
      return (
        <button key={plan} type="button" onClick={() => onElegir(plan)} aria-pressed={activo}
          className="w-full text-left rounded-xl p-3 transition-all"
          style={{ background: activo ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)', border: activo ? '2px solid #B8941E' : '1px solid rgba(0,0,0,0.12)' }}>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-sm font-black" style={{ color: '#111' }}>{NOMBRE_PLAN[plan]}</span>
            <span className="text-sm font-black" style={{ color: '#111' }}>{precio} €<span className="text-xs font-semibold" style={{ color: '#555' }}>/mes</span></span>
          </div>
          {conPrueba && (
            <p className="mb-1.5 rounded-lg px-2 py-1 text-xs font-bold" style={{ background: '#D1FAE5', color: '#065f46' }}>
              Un mes de prueba. Hoy pagas 0 €; el {fechaPrimerCobro()} empieza la cuota de {precio} €/mes. Si cancelas antes, no se cobra nada.
            </p>
          )}
          <ul className="space-y-1">
            {ventajas.map(v => (
              <li key={v} className="flex gap-1.5 text-[0.75rem] leading-snug" style={{ color: '#222' }}>
                <CheckCircle size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#16a34a' }} />{v}
              </li>
            ))}
          </ul>
        </button>
      );
    })}
  </div>
);

export default PlanesDj;
