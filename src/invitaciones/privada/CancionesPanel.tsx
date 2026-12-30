import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Ban, Check, Link2, MessageCircle, Pin, RotateCcw, Send, Trash2, X } from 'lucide-react';
import { llamar, mensajeDe } from '../api';
import { medir } from '../medir';
import { fechaLarga, titulo, type DatosInvitacion } from '../reglas';
import { MAX_NO, type CancionPanel, type Hallada } from '../../../supabase/functions/_shared/cancionesReglas';
import type { Contacto } from './chatXpeak';
import Buscador, { Nota } from './Buscador';
import '../canciones.css';

export interface Musica { abiertas: boolean; no: string[]; codigo_dj: string | null; canciones: CancionPanel[] }

/** Las canciones van aparte del panel: si fallan, la lista de invitados sigue funcionando. */
export function useMusica(llave: string) {
  const [m, setM] = useState<Musica | null>(null);
  const [error, setError] = useState('');
  const pedir = useCallback(async (cuerpo: Record<string, unknown>) => { const r = await llamar<Musica>('musica', { llave, ...cuerpo }); setM(r); setError(''); return r; }, [llave]);
  const cargar = useCallback(() => { pedir({ accion: 'ver' }).catch(e => setError(mensajeDe(e))); }, [pedir]);
  return { m, error, pedir, cargar };
}
type Pedir = ReturnType<typeof useMusica>['pedir'];
type VentanaProps = { titulo: string; cerrar: () => void; children: ReactNode };

interface Props { llave: string; m: Musica | null; error: string; pedir: Pedir; cargar: () => void; avisar: (t: string) => void; Hoja: (p: VentanaProps) => JSX.Element }
export default function CancionesPanel({ llave, m, error, pedir, cargar, avisar, Hoja }: Props) {
  const [ocupado, setOcupado] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [no, setNo] = useState('');
  if (!m) return error ? <section className="gente"><p>{error}</p><button className="btn s" style={{ marginTop: 14 }} onClick={cargar}>Probar otra vez</button></section> : <p role="status">Abriendo las canciones…</p>;

  const hacer = async (cuerpo: Record<string, unknown>, hecho = '') => {
    if (ocupado) return false;
    setOcupado(true);
    try { await pedir(cuerpo); if (hecho) avisar(hecho); return true; } catch (e) { avisar(mensajeDe(e)); return false; } finally { setOcupado(false); }
  };
  const lista = m.canciones.filter(c => c.estado !== 'fuera'), fuera = m.canciones.filter(c => c.estado === 'fuera');
  const c = m.canciones.find(x => x.id === sel);
  const marcar = (id: string, estado: CancionPanel['estado'], hecho: string) => { setSel(null); void hacer({ accion: 'marcar', cancion: id, estado }, hecho); };
  const anadirNo = async (e: FormEvent) => {
    e.preventDefault();
    if (no.trim() && await hacer({ accion: 'no', no: [...m.no, no] })) setNo('');
  };
  const quien = (x: CancionPanel) => (x.quien ? `La pide ${x.quien}` : x.artista || 'La has puesto tú');
  return (
    <>
      <section className="gente">
        <div className="gente-cab"><h2>Lo que piden tus invitados</h2></div>
        {lista.length === 0
          ? <p className="mut">{m.abiertas ? 'Aún no hay ninguna. Quien diga que viene podrá pedir hasta 3 canciones y votar las de los demás.' : 'Tus invitados no pueden pedir canciones. Enciéndelo aquí abajo.'}</p>
          : <ul>{lista.map(x => (
            <li key={x.id}><button className="cl" aria-haspopup="dialog" onClick={() => setSel(x.id)}><Nota de={x.titulo} />
              <span className="ctx"><b>{x.titulo}</b>{x.estado === 'fija' ? <span className="fij"><Pin className="i" aria-hidden />Tiene que sonar</span> : quien(x)}</span>
              {x.votos > 0 && <span className="nv"><b>{x.votos}</b>{x.votos === 1 ? 'voto' : 'votos'}</span>}</button></li>
          ))}</ul>}
      </section>
      <label className="int"><span><b>Los invitados pueden pedir canciones</b>{m.abiertas ? 'Apágalo cuando quieras cerrar la lista.' : 'Ahora solo puedes ponerlas tú.'}</span><input type="checkbox" role="switch" checked={m.abiertas} disabled={ocupado} onChange={e => void hacer({ accion: 'abrir', abiertas: e.target.checked })} /></label>
      <section className="gente">
        <div className="gente-cab"><h2>Añade las tuyas</h2></div>
        <p className="mut">Entran como «Tiene que sonar».</p>
        <Buscador ocupado={ocupado} elegir={h => void hacer({ accion: 'anadir', ...h }, 'Tiene que sonar')} buscar={async q => (await llamar<{ halladas: Hallada[] }>('musica', { llave, accion: 'buscar', q })).halladas} />
      </section>
      <section className="gente">
        <div className="gente-cab"><h2>Que no suene</h2></div>
        <p className="mut">Canciones, artistas o estilos. Tus invitados no ven esta lista.</p>
        {m.no.length < MAX_NO && <form className="veto" onSubmit={e => void anadirNo(e)}><input className="in" value={no} maxLength={60} onChange={e => setNo(e.target.value)} placeholder="Canción o estilo" aria-label="Lo que no debe sonar" /><button className="btn s" disabled={ocupado}>Añadir</button></form>}
        <ul className="chips">
          {m.no.map(n => <li key={n}><span>{n}</span><button aria-label={`Quitar ${n}`} disabled={ocupado} onClick={() => void hacer({ accion: 'no', no: m.no.filter(x => x !== n) })}><X className="i" aria-hidden /></button></li>)}
          {fuera.map(x => <li key={x.id}><span>{x.titulo}</span><button aria-label={`Devolver ${x.titulo} a la lista`} disabled={ocupado} onClick={() => marcar(x.id, 'normal', 'Vuelve a la lista')}><RotateCcw className="i" aria-hidden /></button></li>)}
        </ul>
      </section>
      {c && <Hoja titulo={c.titulo} cerrar={() => setSel(null)}>
        <p className="mut">{[c.artista, c.quien && `la pide ${c.quien}`].filter(Boolean).join(', ') || 'La has puesto tú'}</p>
        {c.estado === 'fija'
          ? <button className="fila" onClick={() => marcar(c.id, 'normal', 'Depende de los votos')}><Pin className="i" aria-hidden /><span><b>Ya no hace falta que suene</b>Vuelve a depender de los votos.</span></button>
          : <button className="fila" onClick={() => marcar(c.id, 'fija', 'Tiene que sonar')}><Pin className="i" aria-hidden /><span><b>Tiene que sonar</b>El DJ la verá arriba, tenga los votos que tenga.</span></button>}
        <button className="fila" onClick={() => marcar(c.id, 'fuera', 'Pasa a «Que no suene»')}><Ban className="i" aria-hidden /><span><b>Que no suene</b>Sale de la lista y el DJ lo sabrá.</span></button>
        <button className="fila peligro" onClick={() => { setSel(null); void hacer({ accion: 'quitar', cancion: c.id }, 'Borrada'); }}><Trash2 className="i" aria-hidden /><span><b>Borrarla</b>Como si nadie la hubiera pedido.</span></button>
      </Hoja>}
    </>
  );
}

type Cara = (p: { nombre: string }) => JSX.Element;
/** ¿Ha entrado en XPEAK en este navegador? Sin esto no se carga el chat. */
const conCuenta = () => { try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); } catch { return false; } };
const ENTRAR = `/auth?mode=login&acceso=1&redirect=${encodeURIComponent('/mis-invitaciones?dj=1')}`;
const POCOS = 4;

/** El enlace del DJ se crea al abrir esta hoja; así el toque de WhatsApp es un enlace normal y no lo frena el navegador. */
export function EnviarDj({ m, pedir, datos, avisar, Cara }: { m: Musica; pedir: Pedir; datos: DatosInvitacion; avisar: (t: string) => void; Cara: Cara }) {
  const [error, setError] = useState('');
  // undefined: mirando. null: sin entrar en su cuenta. 'fallo': no se han podido leer.
  const [chats, setChats] = useState<Contacto[] | null | 'fallo' | undefined>(() => (conCuenta() ? undefined : null));
  const [para, setPara] = useState<Contacto | null>(null);
  const [todos, setTodos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const crear = useCallback(() => { setError(''); pedir({ accion: 'enlace' }).catch(e => setError(mensajeDe(e))); }, [pedir]);
  useEffect(() => { if (!m.codigo_dj) crear(); }, [m.codigo_dj, crear]);
  const mirar = useCallback(() => {
    if (!m.codigo_dj || !conCuenta()) return;
    setChats(undefined);
    import('./chatXpeak').then(x => x.contactos(m.codigo_dj!)).then(setChats).catch(() => setChats('fallo'));
  }, [m.codigo_dj]);
  useEffect(mirar, [mirar]);

  const url = m.codigo_dj && `${window.location.origin}/canciones/${m.codigo_dj}`;
  const fiesta = `la fiesta del ${fechaLarga(datos.fecha)} (${titulo(datos)})`;
  const texto = `Hola. Estas son las canciones para ${fiesta}: las que tienen que sonar, las más pedidas y las que no. ${url}`;
  const mensaje = `Te mando las canciones para ${fiesta}: las que tienen que sonar, las más pedidas y las que no. Si cambio algo, lo verás en el mismo enlace.`;
  const copiar = () => { medir('dj_enviado', '/i'); (navigator.clipboard?.writeText(url ?? '') ?? Promise.reject()).then(() => avisar('Enlace copiado'), () => window.prompt('Copia el enlace:', url ?? '')); };
  const enviar = async () => {
    if (!para || enviando) return;
    setEnviando(true); setError('');
    try {
      const { mandar } = await import('./chatXpeak');
      await mandar(para, `${mensaje}\n${url}`);
      medir('dj_enviado', '/i');
      setChats(l => (Array.isArray(l) ? l.map(c => (c.id === para.id ? { ...c, enviada: true } : c)) : l));
      setPara({ ...para, enviada: true });
    } catch { setError('No se ha podido enviar. Prueba otra vez.'); } finally { setEnviando(false); }
  };

  if (error && !url) return <><p role="alert">{error}</p><button className="btn s full" onClick={crear}>Probar otra vez</button></>;
  if (!url) return <p role="status">Preparando el enlace…</p>;
  if (para) return para.enviada
    ? <>
      <p role="status" className="fila-ok"><Check className="i" aria-hidden /><span><b>{para.nombre} ya la tiene en su chat.</b> Si cambias alguna canción, la verá en el mismo enlace.</span></p>
      <a className="btn full" href={`/dashboard?view=messages&con=${para.id}`}>Abrir el chat</a>
      <button className="btn s full" onClick={() => setPara(null)}>Volver</button>
    </>
    : <>
      <p>Le llegará este mensaje tuyo, con un botón para abrir la lista:</p>
      <blockquote className="globo">{mensaje}</blockquote>
      {error && <p role="alert">{error}</p>}
      <button className="btn full" disabled={enviando} onClick={() => void enviar()}><Send className="i" aria-hidden />{enviando ? 'Enviando…' : `Enviar a ${para.nombre}`}</button>
      <button className="btn s full" disabled={enviando} onClick={() => { setPara(null); setError(''); }}>Volver</button>
    </>;
  const lista = Array.isArray(chats) ? chats : [];
  return (
    <>
      <p>Recibe un enlace con las canciones, también las que no quieres oír. Si cambias algo después, lo verá en el mismo enlace.</p>
      {chats === undefined && <p role="status" className="mut">Buscando tus chats de XPEAK…</p>}
      {chats === 'fallo' && <button className="fila" onClick={mirar}><RotateCcw className="i" aria-hidden /><span><b>No se han podido abrir tus chats</b>Toca para probar otra vez.</span></button>}
      {chats === null && <a className="fila" href={ENTRAR}><MessageCircle className="i" aria-hidden /><span><b>Por el chat de XPEAK</b>Entra en tu cuenta y elige a tu DJ.</span></a>}
      {lista.length > 0 && <div className="chats">
        <h3>Por el chat de XPEAK</h3>
        <ul>{(todos ? lista : lista.slice(0, POCOS)).map(c => (
          <li key={c.id}><button className="fila" onClick={() => setPara(c)}><Cara nombre={c.nombre} /><span><b>{c.nombre}</b>{c.enviada ? <span className="ya"><Check className="i" aria-hidden />Ya se la has mandado</span> : c.oficio}</span></button></li>
        ))}</ul>
        {!todos && lista.length > POCOS && <button className="btn s full" onClick={() => setTodos(true)}>Ver los {lista.length}</button>}
      </div>}
      <a className="fila" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} onClick={() => medir('dj_enviado', '/i')}><Send className="i" aria-hidden /><span><b>Por WhatsApp</b>Eliges a tu DJ y se lo mandas.</span></a>
      <button className="fila" onClick={copiar}><Link2 className="i" aria-hidden /><span><b>Copiar el enlace</b>Para pegarlo donde habléis.</span></button>
    </>
  );
}
