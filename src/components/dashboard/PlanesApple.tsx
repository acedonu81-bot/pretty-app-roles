// Mi plan en la app de iPhone: se compra con Apple y el precio es el que da Apple.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { comprar, gestionar, idProducto, leerPlanApple, preciosApple, restaurar, type PlanApple } from '@/lib/comprasApple';
import { leerMiSuscripcion, type Ciclo, type PlanPago } from '@/lib/pagos';

const NOMBRE: Record<PlanPago, string> = { starter: 'Profesional', business: 'Premium' };
const VIVA = ['active', 'trialing', 'past_due'];

interface Props {
  tier: string;
  esFundador: boolean;
  ventajas: (p: PlanPago) => string[];
  alActivar: () => void;
}

const PlanesApple = ({ tier, esFundador, ventajas, alActivar }: Props) => {
  const { user } = useAuth();
  const [precios, setPrecios] = useState<Record<string, string> | null | 'error'>(null);
  const [apple, setApple] = useState<PlanApple | null>(null);
  const [pagaEnWeb, setPagaEnWeb] = useState<boolean | null | 'error'>(null);
  const [ciclo, setCiclo] = useState<Ciclo>('mensual');
  const [ocupado, setOcupado] = useState<PlanPago | 'restaurar' | null>(null);
  const [tarda, setTarda] = useState(false);

  // Apple a veces no llega a contestar: que no se quede en «Un momento…» sin explicación.
  useEffect(() => {
    setTarda(false);
    if (!ocupado) return;
    const t = setTimeout(() => setTarda(true), 30000);
    return () => clearTimeout(t);
  }, [ocupado]);

  const cargarPrecios = useCallback(() => {
    setPrecios(null);
    preciosApple().then(p => setPrecios(Object.keys(p).length ? p : 'error')).catch(() => setPrecios('error'));
  }, []);
  const cargarPlan = useCallback(async () => {
    if (!user?.id) return;
    const [a, web] = await Promise.all([leerPlanApple(user.id), leerMiSuscripcion()]);
    setApple(a);
    setPagaEnWeb(!!web?.estado && VIVA.includes(web.estado));
  }, [user?.id]);

  useEffect(() => { cargarPrecios(); }, [cargarPrecios]);
  // También cuando cambia el plan (compra terminada, renovación).
  const leerPlan = useCallback(() => {
    cargarPlan().catch(() => setPagaEnWeb(v => (v === null ? 'error' : v)));
  }, [cargarPlan]);
  useEffect(() => { leerPlan(); }, [leerPlan, tier]);
  const reintentar = () => { setPagaEnWeb(v => (v === 'error' ? null : v)); leerPlan(); cargarPrecios(); };

  const activado = async () => {
    toast.success('Listo. Tu plan ya está activo.');
    alActivar();
    await cargarPlan().catch(() => {});
  };

  const elegir = async (p: PlanPago) => {
    if (ocupado || !user?.id) return;
    setOcupado(p);
    try {
      const r = await comprar(p, ciclo, user.id);
      if (r === 'activa' || r === 'sin_efecto') await activado();
      else if (r === 'pendiente') toast.info('La compra está pendiente de aprobar. El plan se activa solo en cuanto se apruebe.');
      else if (r === 'otra_cuenta') toast.error('Ese Apple ID ya paga un plan en otra cuenta de XPEAK.');
      else if (r === 'sin_guardar') toast.error('Apple ha cobrado, pero no hemos podido activar el plan. Se activará solo al volver a abrir la app.');
    } catch {
      toast.error('No se ha podido completar la compra. Inténtalo de nuevo en un momento.');
    } finally { setOcupado(null); }
  };

  const recuperar = async () => {
    if (ocupado) return;
    setOcupado('restaurar');
    try {
      const r = await restaurar();
      if (r === 'activa') await activado();
      else if (r === 'otra_cuenta') toast.error('Esa compra es de otra cuenta de XPEAK.');
      else if (r === 'sin_guardar') toast.error('No se ha podido comprobar la compra. Revisa la conexión y vuelve a intentarlo.');
      else if (r !== 'cancelada') toast.info('No hay ninguna compra en vigor con este Apple ID.');
    } catch {
      toast.error('No se ha podido consultar a Apple. Inténtalo de nuevo.');
    } finally { setOcupado(null); }
  };

  if (pagaEnWeb === null) return null;

  if (apple) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl p-6 flex flex-col gap-3" style={{ background: '#FFFDF7', border: '1.5px solid #D4AF37' }}>
        <p className="font-black text-xl">{NOMBRE[apple.plan]} <span className="text-sm font-bold" style={{ color: '#6b6454' }}>· {apple.ciclo === 'anual' ? 'anual' : 'mensual'}</span></p>
        <p className="text-sm" style={{ color: '#5a4716' }}>
          {apple.renueva ? 'Se renueva el ' : 'Termina el '}
          {new Date(apple.expira_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}.
        </p>
        <button type="button" onClick={() => { gestionar().then(cargarPlan).catch(() => toast.error('Ábrelo en Ajustes del iPhone → tu nombre → Suscripciones.')); }}
          className="rounded-full py-3 font-bold" style={{ background: '#3a2c06', color: '#FFF8E1' }}>
          Cambiar o cancelar
        </button>
      </div>
    );
  }

  // Ya tiene plan por otra vía: no se le vende otro encima.
  if (pagaEnWeb === true || tier !== 'free') {
    return <p className="max-w-xl mx-auto text-center text-sm" style={{ color: '#444' }}>Tu plan ya está activo en esta cuenta.</p>;
  }

  const planes: PlanPago[] = esFundador ? ['business'] : ['starter', 'business'];
  return (
    <div className="max-w-3xl mx-auto">
      {precios === 'error' || pagaEnWeb === 'error' ? (
        <div className="text-center rounded-2xl p-6" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,.25)' }}>
          <p className="text-sm mb-3" style={{ color: '#444' }}>Ahora mismo no podemos enseñarte los planes.</p>
          <button type="button" onClick={reintentar} className="rounded-full px-5 py-2.5 text-sm font-bold" style={{ background: '#3a2c06', color: '#FFF8E1' }}>Volver a intentarlo</button>
        </div>
      ) : precios === null ? (
        <p className="text-center text-sm" style={{ color: '#6b6454' }}>Cargando los planes…</p>
      ) : (
        <>
          <div role="group" aria-label="Forma de pago" className="flex justify-center gap-1 rounded-full p-1 mb-6 w-fit mx-auto" style={{ background: '#F1E8CC' }}>
            {(['mensual', 'anual'] as Ciclo[]).map(c => (
              <button key={c} type="button" aria-pressed={ciclo === c} onClick={() => setCiclo(c)}
                className="rounded-full px-5 py-2 text-sm font-bold" style={ciclo === c ? { background: '#fff', color: '#111' } : { color: '#6b5a1e' }}>
                {c === 'mensual' ? 'Mensual' : 'Anual'}
              </button>
            ))}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {planes.map(p => {
              const precio = precios[idProducto(p, ciclo)];
              if (!precio) return null;
              return (
                <div key={p} className="rounded-3xl p-5 flex flex-col gap-3" style={{ background: '#FFFDF7', border: `1.5px solid ${p === 'starter' ? '#D4AF37' : '#60A5FA'}` }}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-black text-2xl">{NOMBRE[p]}</p>
                    <p className="font-black text-xl whitespace-nowrap">{precio}<span className="text-xs font-bold" style={{ color: '#6b6454' }}>{ciclo === 'anual' ? '/año' : '/mes'}</span></p>
                  </div>
                  <button type="button" disabled={!!ocupado} onClick={() => elegir(p)}
                    className="rounded-full py-3 font-bold disabled:opacity-60"
                    style={p === 'starter' ? { background: '#3a2c06', color: '#FFF8E1' } : { background: '#1e3a8a', color: '#EFF6FF' }}>
                    {ocupado === p ? 'Un momento…' : `Elegir ${NOMBRE[p]}`}
                  </button>
                  <div className="flex flex-col gap-2 pt-1">
                    {ventajas(p).map(v => (
                      <div key={v} className="flex items-start gap-2">
                        <CheckCircle size={15} style={{ color: '#059669', flexShrink: 0, marginTop: 3 }} />
                        <span className="text-sm" style={{ color: '#444' }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {tarda && (
        <p role="status" className="text-sm mt-5 text-center font-bold" style={{ color: '#5a4716' }}>
          Apple está tardando en contestar. Si no ves su ventana, cierra la app, ábrela y prueba otra vez.
        </p>
      )}
      <p className="text-xs leading-relaxed mt-6 text-center" style={{ color: '#6b6454' }}>
        El pago se carga a tu cuenta de Apple. La suscripción se renueva sola por el mismo periodo y precio,
        salvo que la canceles al menos 24 horas antes de que termine. Puedes cambiarla o cancelarla en Ajustes
        del iPhone → tu nombre → Suscripciones.
      </p>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-4 text-sm font-bold" style={{ color: '#8B6A00' }}>
        <button type="button" onClick={recuperar} disabled={!!ocupado} className="underline disabled:opacity-60">{ocupado === 'restaurar' ? 'Comprobando…' : 'Restaurar compras'}</button>
        <Link to="/terminos" className="underline">Términos</Link>
        <Link to="/privacidad" className="underline">Privacidad</Link>
      </div>
    </div>
  );
};

export default PlanesApple;
