import { useEffect, useState } from 'react';
import Invitacion, { type MiRespuesta } from '../Invitacion';
import { ErrorInvitacion, llamar, mensajeDe } from '../api';
import { titulo, type DatosInvitacion, type IdPlantilla } from '../reglas';
import { medir } from '../medir';
import { navegador } from './llaves';
import CancionesInvitado from './CancionesInvitado';

interface Vista { plantilla: IdPlantilla; datos: DatosInvitacion; pasada: boolean; mia: MiRespuesta | null }

export default function InvitadoPage({ codigo }: { codigo: string }) {
  const [v, setV] = useState<Vista | null>(null);
  const [error, setError] = useState<{ texto: string; fin: boolean } | null>(null);
  const [vez, setVez] = useState(0);
  useEffect(() => {
    let vivo = true;
    setError(null);
    llamar<Vista>('publica', { accion: 'ver', codigo, navegador: navegador(), cuenta: vez === 0 })
      .then(r => { if (!vivo) return; setV(r); document.title = titulo(r.datos); medir('abierta', '/i'); })
      .catch(e => vivo && setError({ texto: mensajeDe(e), fin: e instanceof ErrorInvitacion && e.estado === 404 }));
    return () => { vivo = false; };
  }, [codigo, vez]);
  if (error) return (
    <main className="box">
      <h1>{error.fin ? 'Esta invitación ya no está disponible' : 'No se ha podido abrir'}</h1>
      <p>{error.fin ? 'Habla con quien te la envió.' : error.texto}</p>
      {!error.fin && <button className="btn" style={{ marginTop: 20 }} onClick={() => setVez(x => x + 1)}>Probar otra vez</button>}
    </main>
  );
  if (!v) return <main className="box"><p role="status">Abriendo la invitación…</p></main>;
  return (
    <main>
      <Invitacion {...v} extra={v.mia?.viene && !v.pasada && <CancionesInvitado codigo={codigo} />} url={`${window.location.origin}/i/${codigo}`}
        responder={async r => { const x = await llamar<{ mia?: MiRespuesta }>('publica', { accion: 'responder', codigo, navegador: navegador(), ...r }); medir('responde', '/i'); if (x.mia) setV(a => a && { ...a, mia: x.mia! }); return x.mia ?? r; }} />
    </main>
  );
}
