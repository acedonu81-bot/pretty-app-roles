import { useEffect, useState } from 'react';
import Portada from '../Portada';
import { PLANTILLA } from '../plantillas';
import { ejemploDe } from '../Formulario';
import { guardarSolicitud, type DeSolicitud } from '../borrador';
import { seCobra } from '../cobro';
import { euros, PRECIO_INVITACION, type IdPlantilla } from '../reglas';
import { medir } from '../medir';

const CLAVE = 'xpeak_invitacion_ahora_no';
const escondida = () => { try { return Date.now() - Number(localStorage.getItem(CLAVE) ?? 0) < 30 * 864e5; } catch { return false; } };

/** Debajo de «Enviado»: la solicitud ya ha salido, esto no la frena. Se monta solo con el interruptor encendido. */
export default function OfertaInvitacion({ solicitud }: { solicitud?: DeSolicitud }) {
  const [fuera, setFuera] = useState(escondida);
  useEffect(() => { if (!fuera) medir('oferta_vista'); }, [fuera]);
  if (fuera) return null;
  const muestras: IdPlantilla[] = /empresa|congreso/i.test(solicitud?.evento ?? '') ? ['eclipse', 'cartel', 'espejos'] : ['hinchable', 'espejos', 'bodegon'];
  return (
    <aside aria-label="Invitaciones" className="mt-6 rounded-2xl p-5 text-center" style={{ background: '#FBF3DD', border: '1px solid rgba(122,98,22,0.16)', color: '#17130A' }}>
      <div className="mb-5 flex justify-center pt-2" aria-hidden>
        {muestras.map((k, i) => (
          <div key={k} className="overflow-hidden rounded-xl" style={{ width: 96, flex: 'none', margin: '0 -9px', rotate: `${(i - 1) * 7}deg`, translate: i === 1 ? '0 -6px' : '0 6px', zIndex: i === 1 ? 1 : 0, boxShadow: '0 8px 20px #17130a40' }}><Portada plantilla={k} datos={ejemploDe(PLANTILLA[k])} /></div>
        ))}
      </div>
      <h4 className="text-lg font-black">Ahora, invita a tu gente</h4>
      <p className="mx-auto mb-4 mt-2 text-[15px] leading-relaxed" style={{ maxWidth: 310 }}>Haz la invitación de tu fiesta y mándasela por WhatsApp. Ellos contestan si vienen y tú ves la lista.</p>
      <a href="/invitaciones/crear" onClick={() => guardarSolicitud(solicitud ?? { evento: '' }, !solicitud)} className="flex min-h-[50px] items-center justify-center rounded-xl px-5 text-base font-bold" style={{ background: '#D4AF37', color: '#17130A' }}>{seCobra() ? 'Hacer la invitación' : 'Hacer la invitación gratis'}</a>
      {seCobra() && <p className="mt-2 text-xs" style={{ color: '#5C543F' }}>{euros(PRECIO_INVITACION)} por evento. Verla antes no cuesta nada.</p>}
      <button type="button" className="mt-1 min-h-[44px] px-4 text-sm font-bold underline"
        onClick={() => { medir('ahora_no'); try { localStorage.setItem(CLAVE, String(Date.now())); } catch { /* nada */ } setFuera(true); }}>Ahora no</button>
    </aside>
  );
}
