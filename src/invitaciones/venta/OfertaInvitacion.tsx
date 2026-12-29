import { useEffect, useState } from 'react';
import Portada from '../Portada';
import { PLANTILLA } from '../plantillas';
import { ejemploDe } from '../Formulario';
import { guardarSolicitud, type DeSolicitud } from '../borrador';
import { seCobra } from '../cobro';
import { euros, PRECIO_INVITACION } from '../reglas';
import { medir } from '../medir';

const CLAVE = 'xpeak_invitacion_ahora_no';
const escondida = () => { try { return Date.now() - Number(localStorage.getItem(CLAVE) ?? 0) < 30 * 864e5; } catch { return false; } };

/** Debajo de «Enviado»: la solicitud ya ha salido, esto no la frena. Se monta solo con el interruptor encendido. */
export default function OfertaInvitacion({ solicitud }: { solicitud?: DeSolicitud }) {
  const [fuera, setFuera] = useState(escondida);
  useEffect(() => { if (!fuera) medir('oferta_vista'); }, [fuera]);
  if (fuera) return null;
  return (
    <aside aria-label="Invitaciones" className="mt-6 rounded-2xl p-5 text-center" style={{ background: '#FBF3DD', border: '1px solid rgba(122,98,22,0.16)', color: '#17130A' }}>
      <div className="mx-auto mb-4 overflow-hidden rounded-lg" style={{ width: 104, rotate: '-3deg', boxShadow: '0 8px 20px #17130a30' }}><Portada plantilla="espejos" datos={ejemploDe(PLANTILLA.espejos)} /></div>
      <h4 className="text-lg font-black">¿Ya tienes las invitaciones?</h4>
      <p className="mb-4 mt-1 text-sm">Elige un diseño, mándalo por WhatsApp y sabrás quién viene.</p>
      <a href="/invitaciones/crear" onClick={() => guardarSolicitud(solicitud ?? { evento: '' }, !solicitud)} className="block rounded-xl px-5 py-3 text-sm font-bold" style={{ background: '#D4AF37', color: '#17130A' }}>Crear mi invitación</a>
      <p className="mt-2 text-xs" style={{ color: '#5C543F' }}>{seCobra() ? `${euros(PRECIO_INVITACION)} por evento. Verla antes no cuesta nada.` : 'Gratis.'}</p>
      <button type="button" className="mt-1 min-h-[44px] px-4 text-sm font-bold underline"
        onClick={() => { medir('ahora_no'); try { localStorage.setItem(CLAVE, String(Date.now())); } catch { /* nada */ } setFuera(true); }}>Ahora no</button>
    </aside>
  );
}
