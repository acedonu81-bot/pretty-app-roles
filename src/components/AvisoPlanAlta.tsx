import { lazy, Suspense } from 'react';
import { CreditCard } from 'lucide-react';
import { isNative } from '@/lib/capacitor';
import { cobrosActivos } from '@/lib/pagos';
import { zonaDePago } from '@/lib/altaDePago';
import { subscriptionPlans } from '@/lib/subscriptions';

// Desde el 1 ene 2027 la ficha se publica sin plan en toda España y el plan se pide al contestar
// a un cliente (PLAN_AL_ENTRAR en lib/altaDePago.ts). Se sigue contando desde el principio.
// El plan se cuenta ANTES de crear la cuenta (31 dic 2026). El registro decía «Sin tarjeta de
// crédito» y, un minuto después, el DJ de Madrid, Barcelona o Andalucía se encontraba con los
// planes y la tarjeta: de 7 que los vieron, ninguno terminó el pago.
// Son dos avisos porque quien entra con Google no llega a tocar la ciudad: la línea de arriba la
// ve todo el mundo y el detalle sale al elegir una ciudad de pago.
// En las apps no se da precio ni mes de prueba: en iPhone cobra Apple y la prueba no existe.

const PRECIO = subscriptionPlans.find(p => p.id === 'starter')!.monthlyPrice
  .toLocaleString('es-ES', { minimumFractionDigits: 2 });

// Oficios con enlace propio que no pagan por entrar. El resto (sin oficio, «profesional»,
// «pontuprecio», «dj»…) puede acabar siendo DJ, así que se le avisa.
const SIN_PLAN = ['staff', 'azafata', 'peluqueria', 'empresario'];
const puedeSerDj = (rol: string) => !SIN_PLAN.includes(rol);

// El dibujo del desayuno lleva el precio: en las apps no sale. Se carga aparte y con el alto ya
// reservado, para que el formulario no dé un salto. En móvil va con el aviso de la ciudad; en
// ordenador, en la columna de la izquierda.
const DesayunoPlan = lazy(() => import('@/components/DesayunoPlan'));
export const Desayuno = ({ sitio }: { sitio: 'ciudad' | 'lateral' | 'para_djs' }) => (
  <div style={{ aspectRatio: '308 / 300' }}>
    <Suspense fallback={null}><DesayunoPlan sitio={sitio} /></Suspense>
  </div>
);

export const DesayunoLateral = ({ rol }: { rol: string }) => {
  if (isNative || !puedeSerDj(rol) || !cobrosActivos()) return null;
  return (
    <div className="mt-8">
      <p className="text-xs font-bold mb-2" style={{ color: 'rgba(0,0,0,0.6)' }}>Si eres DJ o disco móvil en Madrid, Barcelona o Andalucía</p>
      <Desayuno sitio="lateral" />
    </div>
  );
};

export const LineaAlta = ({ rol }: { rol: string }) => {
  if (rol === 'empresario') return <>Solo 30 segundos · Sin tarjeta de crédito</>;
  if (!puedeSerDj(rol) || !cobrosActivos()) return <>Solo 30 segundos</>;
  return (
    <>
      Solo 30 segundos, sin tarjeta. Si eres DJ o disco móvil, para contestar a los clientes necesitas un plan
      {isNative ? '.' : <>: <strong style={{ color: '#111' }}>desde {PRECIO}&nbsp;€ al mes</strong>. En Madrid, Barcelona y Andalucía, el primer mes es de prueba. Sin permanencia.</>}
    </>
  );
};

export const AvisoPlanCiudad = ({ rol, ciudad }: { rol: string; ciudad: string }) => {
  const zona = zonaDePago(ciudad);
  if (!zona || !puedeSerDj(rol) || !cobrosActivos()) return null;
  return (
    <>
    {!isNative && <div className="mb-3 md:hidden"><Desayuno sitio="ciudad" /></div>}
    <div role="status" className="flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm leading-snug"
      style={{ background: '#F1FAF5', border: '1px solid rgba(5,150,105,0.35)', color: '#1f2937' }}>
      <CreditCard size={17} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: '#047857' }} />
      <div>
        <p className="font-black" style={{ color: '#065f46' }}>¿Eres DJ o disco móvil? Publicas tu ficha sin tarjeta</p>
        {isNative
          ? <p className="mt-1">Para contestar a los clientes necesitas un plan. Lo eliges cuando te llegue una solicitud. Sin permanencia.</p>
          : <p className="mt-1">Cuando te llegue una solicitud, para contestarla necesitas un plan, desde {PRECIO}&nbsp;€ al mes. En {zona} el primer mes es de prueba: si cancelas antes de que acabe, no se cobra nada. Sin permanencia.</p>}
        <p className="mt-1" style={{ color: '#4b5563' }}>Los demás oficios contestan sin plan.</p>
      </div>
    </div>
    </>
  );
};
