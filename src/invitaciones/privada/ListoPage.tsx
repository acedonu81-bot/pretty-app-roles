import { useEffect, useState } from 'react';
import { llamar } from '../api';
import { olvidarBorrador } from '../borrador';
import { ponerLlave } from './llaves';

/** Vuelta de Stripe. Solo se fía de lo que diga el servidor. */
export default function ListoPage({ sesion }: { sesion: string }) {
  const [estado, setEstado] = useState<'mirando' | 'correo' | 'tarda' | 'mal'>('mirando');
  useEffect(() => {
    let vivo = true;
    (async () => {
      for (let i = 0; i < 12 && vivo; i++) {
        try {
          const r = await llamar<{ estado: string; llave?: string }>('compra', { accion: 'comprobar', sesion });
          if (!vivo) return;
          if (r.estado === 'pagada' && r.llave) { olvidarBorrador(); ponerLlave(r.llave); window.location.replace('/mis-invitaciones?nueva=1'); return; }
          if (r.estado === 'correo') { olvidarBorrador(); return setEstado('correo'); }
        } catch (e) { if ((e as { estado?: number }).estado === 404) return vivo && setEstado('mal'); }
        await new Promise(r => setTimeout(r, 2500));
      }
      if (vivo) setEstado('tarda');
    })();
    return () => { vivo = false; };
  }, [sesion]);
  const textos = {
    mirando: ['Comprobando el pago', 'Son unos segundos.'],
    correo: ['Tu invitación está pagada', 'Te hemos mandado un correo con el botón para entrar a tu panel.'],
    tarda: ['El pago está tardando', 'Si se ha cobrado, en unos minutos te llega un correo con el botón para entrar. No hace falta pagar otra vez.'],
    mal: ['No encontramos ese pago', 'Si has pagado, mira tu correo: ahí está el botón para entrar a tu panel.'],
  }[estado];
  return (
    <main className="box" role="status">
      <h1>{textos[0]}</h1><p>{textos[1]}</p>
      {estado !== 'mirando' && <p style={{ marginTop: 20 }}><a className="btn s" href="/mis-invitaciones">No me ha llegado el correo</a></p>}
    </main>
  );
}
