import { useEffect, useState } from 'react';
import { Calendar, MapPin, MessageCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import PlanesDj, { precioPlan } from '@/components/PlanesDj';
import { tocaPrueba } from '@/lib/mesDePrueba';
import { iniciarPago, leerMiSuscripcion } from '@/lib/pagos';
import { NOMBRE_PLAN, type Plan } from '@/lib/ventajasPlan';
import { track } from '@/lib/track';

// El plan se pide aquí, con la solicitud del cliente delante, y no al darse de alta (1 ene 2027):
// de 8 DJs que vieron los planes en el registro, 4 llegaron a Stripe y ninguno terminó.

/** Al volver de Stripe, Mi plan ofrece seguir con la solicitud que se quedó a medias. */
export const CONTESTAR_TRAS_PAGO = 'xpeak_contestar_tras_pago';

interface Props {
  solicitud: { requester_name: string | null; fecha: string | null; event_location: string | null };
  roles: string[];
  ciudad: string | null | undefined;
  onClose: () => void;
}

const PlanParaContestar = ({ solicitud, roles, ciudad, onClose }: Props) => {
  const [plan, setPlan] = useState<Plan>('starter');
  const [abriendo, setAbriendo] = useState(false);
  // null: aún no se sabe si ya tuvo un plan; no se promete la prueba hasta saberlo.
  const [yaTuvoPlan, setYaTuvoPlan] = useState<boolean | null>(null);
  useEffect(() => {
    track('plan_base_aviso_visto', { estado: 'plan_para_contestar' });
    leerMiSuscripcion().then(s => setYaTuvoPlan(!!s?.estado))
      // Sin ese dato no se promete la prueba; si le toca, la pone igual crear-checkout.
      .catch(() => setYaTuvoPlan(true));
  }, []);
  const conPrueba = yaTuvoPlan === false && tocaPrueba(roles, ciudad, false);
  const cliente = solicitud.requester_name?.trim().split(/\s+/)[0] || 'El cliente';

  const pagar = async () => {
    if (abriendo) return;
    setAbriendo(true);
    track('plan_base_ver_planes', { origen: 'plan_para_contestar', plan });
    try { sessionStorage.setItem(CONTESTAR_TRAS_PAGO, '1'); } catch { /* sin almacenamiento: vuelve a Mi plan */ }
    try { await iniciarPago(plan, 'mensual', conPrueba); } finally { setAbriendo(false); }
  };

  return (
    <Dialog open onOpenChange={abierto => { if (!abierto) onClose(); }}>
      <DialogContent className="flex max-h-[92vh] w-[calc(100%-1.5rem)] max-w-md flex-col gap-0 overflow-hidden rounded-2xl border-0 bg-white p-0" style={{ color: '#111' }}>
        <div className="overflow-y-auto p-6">
          <DialogTitle className="pr-8 text-xl font-black leading-tight" style={{ fontFamily: 'Syne, sans-serif', color: '#111' }}>
            {cliente} espera tu respuesta
          </DialogTitle>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 rounded-xl px-3 py-2.5 text-sm" style={{ background: '#F1FAF5', color: '#1f4d3b' }}>
            {solicitud.fecha && <span className="flex items-center gap-1.5"><Calendar size={14} aria-hidden="true" />{solicitud.fecha}</span>}
            {solicitud.event_location && <span className="flex items-center gap-1.5"><MapPin size={14} aria-hidden="true" />{solicitud.event_location}</span>}
          </div>
          <DialogDescription className="mt-3 text-sm leading-relaxed" style={{ color: '#374151' }}>
            Para ponerle precio y escribirle necesitas un plan. Sirve para esta solicitud y para todas las que te lleguen. Sin permanencia.
          </DialogDescription>
          <div className="mt-4">
            <PlanesDj roles={roles} elegido={plan} onElegir={setPlan} conPrueba={conPrueba} />
          </div>
        </div>
        <div className="flex-shrink-0 p-6 pt-4" style={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}>
          <button type="button" onClick={() => void pagar()} disabled={abriendo || yaTuvoPlan === null}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-black disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
            <MessageCircle size={16} aria-hidden="true" />
            {abriendo ? 'Abriendo el pago…' : conPrueba ? 'Empezar mi mes de prueba y contestar' : `Activar ${NOMBRE_PLAN[plan]} por ${precioPlan(plan)} € y contestar`}
          </button>
          <p className="mt-2 text-center text-xs" style={{ color: '#4b5563' }}>Pago seguro con Stripe. Al terminar vuelves a la solicitud.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PlanParaContestar;
