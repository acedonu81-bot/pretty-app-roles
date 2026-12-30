// Lo que cobra un DJ en una noche frente a lo que cuesta XPEAK un año, en los dos planes
// (30 dic 2026, opción B elegida por Daniel). Solo tres números. Ver src/lib/unEvento.ts.
import { NOCHE } from '@/lib/unEvento';
import { PRECIOS_ANUALES } from '@/lib/subscriptions';

const euros = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';
const PLANES = [
  { nombre: 'Profesional', precio: PRECIOS_ANUALES.starter, fondo: '#FFF3C4' },
  { nombre: 'Premium', precio: PRECIOS_ANUALES.business, fondo: '#FFD84D' },
];

const UnEvento = ({ className = '' }: { className?: string }) => (
  <section aria-label="Con un solo evento pagas todo el año" className={className} style={{ color: '#17120A' }}>
    <h3 className="text-center text-[2rem] sm:text-5xl font-black leading-[1.08]" style={{ color: '#17120A', textWrap: 'balance' }}>¿Y todavía te lo estás pensando?</h3>
    <p className="mt-3 text-center text-lg sm:text-xl font-bold">Si eres DJ, con un solo evento pagas todo el año.</p>
    <div className="mt-6 overflow-hidden rounded-3xl md:grid md:grid-cols-[1.35fr_1fr]">
      <div className="relative flex min-h-[260px] md:min-h-[400px] flex-col justify-end p-6 md:p-9 text-white">
        <img src="/images/pexels/roles/dj.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,.45) 55%,rgba(0,0,0,.1))' }} />
        <p className="relative text-lg md:text-xl font-bold">Lo que cobras en una noche</p>
        <p className="relative font-black leading-none tracking-tighter whitespace-nowrap text-[5.5rem] md:text-[7.5rem]">{euros(NOCHE.total)}</p>
      </div>
      <div className="flex flex-col">
        <p className="px-5 md:px-7 py-4 text-lg md:text-xl font-bold leading-tight text-white" style={{ background: '#17120A' }}>Lo que cuesta XPEAK un año entero</p>
        <div className="grid grid-cols-2 md:grid-cols-1 flex-1">
          {PLANES.map(p => (
            <div key={p.nombre} className="flex flex-col justify-center px-4 md:px-7 py-6" style={{ background: p.fondo }}>
              <p className="text-lg md:text-xl font-bold">{p.nombre}</p>
              <p className="font-black leading-tight tracking-tighter whitespace-nowrap text-[1.8rem] min-[390px]:text-[1.95rem] md:text-6xl">{euros(p.precio)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    <p className="mt-4 text-center text-xs" style={{ color: '#4b5563' }}>Ejemplo: {NOCHE.horas} horas a {NOCHE.hora} € la hora. Planes con pago anual, IVA incluido.</p>
  </section>
);

export default UnEvento;
