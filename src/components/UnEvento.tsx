// Una fiesta frente a un año de plan (30 dic 2026). Ver src/lib/unEvento.ts.
import { FIESTA_EJEMPLO } from '@/lib/unEvento';
import { PRECIOS_ANUALES, subscriptionPlans } from '@/lib/subscriptions';

const euros = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';
const alAnoPorMeses = (id: string) => euros(Math.round(subscriptionPlans.find(p => p.id === id)!.monthlyPrice * 1200) / 100);

const FILAS = [
  { t: 'Una fiesta tuya', n: FIESTA_EJEMPLO.total, fondo: '#059669' },
  { t: 'Premium, todo el año', n: PRECIOS_ANUALES.business, fondo: '#D4AF37' },
  { t: 'Profesional, todo el año', n: PRECIOS_ANUALES.starter, fondo: '#2563EB' },
];

const UnEvento = ({ className = '' }: { className?: string }) => (
  <section aria-label="Con un solo evento pagas todo el año" className={className}>
    <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: '#8B6A00' }}>Si eres DJ o disco móvil</p>
    <h3 className="mt-1 text-2xl md:text-3xl font-black leading-tight" style={{ color: '#111' }}>Con un solo evento pagas todo el año</h3>
    <dl className="mt-4 space-y-3">
      {FILAS.map(f => (
        <div key={f.t}>
          <div className="flex items-baseline justify-between gap-3" style={{ color: '#111' }}>
            <dt className="text-sm font-bold">{f.t}</dt>
            <dd className="text-lg font-black tabular-nums whitespace-nowrap">{euros(f.n)}</dd>
          </div>
          <div aria-hidden className="mt-1 h-3 rounded-full" style={{ width: `${(f.n / FIESTA_EJEMPLO.total) * 100}%`, background: f.fondo }} />
        </div>
      ))}
    </dl>
    <p className="mt-3 text-xs leading-relaxed" style={{ color: '#4b5563' }}>
      Ejemplo: una fiesta de {FIESTA_EJEMPLO.horas} horas a {FIESTA_EJEMPLO.hora} € la hora. Precio de los planes pagando por años, con IVA. Mes a mes también te sale: {alAnoPorMeses('business')} y {alAnoPorMeses('starter')} en 12 meses.
    </p>
  </section>
);

export default UnEvento;
