import { useCallback, useEffect, useState } from 'react';
import { Check, ChevronUp } from 'lucide-react';
import { llamar, mensajeDe } from '../api';
import { medir } from '../medir';
import { MAX_CANCIONES, type CancionInvitado, type Hallada } from '../../../supabase/functions/_shared/cancionesReglas';
import { navegador } from './llaves';
import Buscador, { Nota } from './Buscador';
import '../canciones.css';

interface Vista { abiertas: boolean; ya: boolean; canciones: CancionInvitado[] }

/** Debajo de «Te esperamos». Si algo falla al abrir, no sale: la invitación no depende de esto. */
export default function CancionesInvitado({ codigo }: { codigo: string }) {
  const [v, setV] = useState<Vista | null>(null);
  const [aviso, setAviso] = useState<{ bien: boolean; texto: string } | null>(null);
  const [todas, setTodas] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const pedir = useCallback(<T,>(cuerpo: Record<string, unknown>) => llamar<T>('musica', { codigo, navegador: navegador(), ...cuerpo }), [codigo]);
  useEffect(() => {
    let vivo = true;
    const ver = () => { if (document.visibilityState === 'visible') pedir<Vista>({ accion: 'ver' }).then(r => vivo && setV(r), () => undefined); };
    ver();
    document.addEventListener('visibilitychange', ver);
    return () => { vivo = false; document.removeEventListener('visibilitychange', ver); };
  }, [pedir]);
  if (!v || (!v.abiertas && !v.canciones.length)) return null;

  const hacer = async (cuerpo: Record<string, unknown>, bien: (r: Vista) => string) => {
    if (ocupado) return;
    setOcupado(true); setAviso(null);
    try { const r = await pedir<Vista>(cuerpo); setV(r); const t = bien(r); if (t) setAviso({ bien: true, texto: t }); } catch (e) { setAviso({ bien: false, texto: mensajeDe(e) }); } finally { setOcupado(false); }
  };
  const elegir = (h: Hallada) => { medir('cancion', '/i'); void hacer({ accion: 'pedir', ...h }, r => (r.ya ? `«${h.titulo}» ya estaba pedida. Tu voto cuenta.` : `«${h.titulo}» ya está en la lista.`)); };
  const quedan = MAX_CANCIONES - v.canciones.filter(c => c.mia).length;
  const visibles = todas ? v.canciones : v.canciones.filter((c, i) => i < 5 || c.mia);
  return (
    <section className="pide">
      <h2>¿Qué canción no puede faltar?</h2>
      {!v.abiertas ? <p>La lista ya está cerrada. Gracias por las ideas.</p>
        : quedan > 0 ? <>
          <p>{quedan === MAX_CANCIONES ? `Pide hasta ${MAX_CANCIONES}. Las verá quien ponga la música.` : quedan === 1 ? 'Te queda una por pedir.' : `Te quedan ${quedan} por pedir.`}</p>
          <Buscador ocupado={ocupado} elegir={elegir} buscar={async q => (await pedir<{ halladas: Hallada[] }>({ accion: 'buscar', q })).halladas} />
        </> : <p>Ya has pedido tus {MAX_CANCIONES} canciones. Puedes votar las de los demás.</p>}
      <p className="av" role={aviso && !aviso.bien ? 'alert' : 'status'}>{aviso && <>{aviso.bien && <Check className="i" aria-hidden />}{aviso.texto}</>}</p>
      {v.canciones.length > 0 && <>
        <h3>Las más pedidas</h3>
        <ul>{visibles.map(c => (
          <li className="cl" key={c.id}>
            <Nota de={c.titulo} />
            <span className="ctx"><b>{c.titulo}</b>{c.mia ? 'Es tuya' : c.artista}</span>
            {c.mia && v.abiertas && <button type="button" className="retira" disabled={ocupado} aria-label={`Quitar ${c.titulo}`} onClick={() => void hacer({ accion: 'votar', cancion: c.id, si: false }, () => 'Quitada. Puedes pedir otra.')}>Quitar</button>}
            <button type="button" className="vt" aria-pressed={c.votada} disabled={ocupado || c.mia || !v.abiertas} aria-label={`Votar ${c.titulo}, ${c.votos} ${c.votos === 1 ? 'voto' : 'votos'}`} onClick={() => void hacer({ accion: 'votar', cancion: c.id, si: !c.votada }, () => '')}><ChevronUp className="i" aria-hidden /><b>{c.votos}</b></button>
          </li>
        ))}</ul>
        {visibles.length < v.canciones.length && <button type="button" className="ib o" onClick={() => setTodas(true)}>Ver las {v.canciones.length} canciones</button>}
      </>}
    </section>
  );
}
