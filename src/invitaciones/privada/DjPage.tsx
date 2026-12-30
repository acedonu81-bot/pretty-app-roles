import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Ban, CalendarDays, Check, Copy, MapPin, Pin, Users } from 'lucide-react';
import { PLANTILLA } from '../plantillas';
import { hacerPieza, mayuscula } from '../pieza';
import { ErrorInvitacion, llamar, mensajeDe } from '../api';
import { medir } from '../medir';
import { fechaLarga, frase, titulo, type DatosInvitacion, type IdPlantilla } from '../reglas';
import type { Cancion } from '../../../supabase/functions/_shared/cancionesReglas';
import { Nota } from './Buscador';
import '../fuentes.css';
import '../privada.css';
import '../canciones.css';

interface Vista { plantilla: IdPlantilla; datos: DatosInvitacion; personas: number; no: string[]; canciones: Cancion[] }
const ESTRECHAS: IdPlantilla[] = ['espejos', 'marquesina', 'embarque'];

/** Lo que abre el DJ. Solo mira; lo que marca como puesto se queda en su móvil. */
export default function DjPage({ codigo }: { codigo: string }) {
  const [v, setV] = useState<Vista | null>(null);
  const [error, setError] = useState<{ texto: string; fin: boolean } | null>(null);
  const [toast, setToast] = useState('');
  const reloj = useRef<number>();
  const clave = `xpeak_dj_${codigo}`;
  const [puestas, setPuestas] = useState<string[]>(() => { try { const x = JSON.parse(localStorage.getItem(clave) ?? '[]'); return Array.isArray(x) ? x : []; } catch { return []; } });
  const avisar = (t: string) => { setToast(t); window.clearTimeout(reloj.current); reloj.current = window.setTimeout(() => setToast(''), 2600); };
  const cargar = useCallback(() => llamar<Vista>('musica', { dj: codigo }).then(r => { setV(r); setError(null); document.title = `Canciones: ${titulo(r.datos)}`; medir('dj_abre', '/i'); })
    .catch(e => setError({ texto: mensajeDe(e), fin: e instanceof ErrorInvitacion && e.estado === 404 })), [codigo]);
  useEffect(() => {
    void cargar();
    const f = () => { if (document.visibilityState === 'visible') void cargar(); };
    document.addEventListener('visibilitychange', f);
    const cada = window.setInterval(f, 60_000);
    return () => { document.removeEventListener('visibilitychange', f); window.clearInterval(cada); };
  }, [cargar]);
  // En cabina puede fallar la cobertura: con la lista ya abierta, un fallo no la quita.
  if (error && (error.fin || !v)) return (
    <main className="box"><h1>{error.fin ? 'Este enlace ya no está disponible' : 'No se ha podido abrir'}</h1><p>{error.fin ? 'Pide otro a quien organiza la fiesta.' : error.texto}</p>
      {!error.fin && <button className="btn" style={{ marginTop: 20 }} onClick={() => void cargar()}>Probar otra vez</button>}</main>
  );
  if (!v) return <main className="box"><p role="status">Abriendo las canciones…</p></main>;

  const d = v.datos, fijas = v.canciones.filter(c => c.estado === 'fija'), resto = v.canciones.filter(c => c.estado !== 'fija');
  const marcar = (id: string) => { const n = puestas.includes(id) ? puestas.filter(x => x !== id) : [...puestas, id]; setPuestas(n); try { localStorage.setItem(clave, JSON.stringify(n)); } catch { /* vale para esta visita */ } };
  const linea = (c: Cancion) => [c.artista, c.titulo].filter(Boolean).join(' - ');
  const copiar = () => {
    const bloque = (t: string, l: string[]) => (l.length ? [`${t}:`, ...l, ''] : []);
    const texto = [`${titulo(d)}, ${fechaLarga(d.fecha)}`, '', ...bloque('Tiene que sonar', fijas.map(linea)), ...bloque('Más pedidas', resto.map(linea)), ...bloque('Que no suene', v.no)].join('\n').trim();
    (navigator.clipboard?.writeText(texto) ?? Promise.reject()).then(() => avisar('Lista copiada'), () => avisar('Tu navegador no deja copiar'));
  };
  const fila = (c: Cancion) => (
    <li key={c.id}><button className={`cl${puestas.includes(c.id) ? ' sono' : ''}`} aria-pressed={puestas.includes(c.id)} onClick={() => marcar(c.id)}>
      <Nota de={c.titulo} /><span className="ctx"><b>{c.titulo}</b>{[c.artista, c.votos > 0 && `${c.votos} ${c.votos === 1 ? 'voto' : 'votos'}`].filter(Boolean).join(', ')}</span><span className="mk"><Check className="i" aria-hidden /></span></button></li>
  );
  return (
    <main className="pan dj" style={PLANTILLA[v.plantilla].tema as CSSProperties}>
      <header className="cab"><div className="cab-in">
        <div className="cab-top"><a className="logo" href="/">XPEAK</a>{v.canciones.length > 0 && <button className="redondo" aria-label="Copiar la lista" onClick={copiar}><Copy className="i" aria-hidden /></button>}</div>
        <div className="cab-tx">
          <h1><span className={`nom${v.plantilla === 'espejos' ? ' alto' : ''}`} style={{ fontSize: ESTRECHAS.includes(v.plantilla) ? hacerPieza(d, false).cuerpo(20, 150) : hacerPieza(d, false).cuerpo(13, 92) }}>{d.nombre}</span> <span className="fra">{frase(d)}</span></h1>
          <p className="dato"><CalendarDays className="i" aria-hidden /><span>{mayuscula(fechaLarga(d.fecha))}, {d.hora}</span></p>
          <p className="dato"><MapPin className="i" aria-hidden /><span>{d.lugar}</span></p>
          {v.personas > 0 && <p className="dato"><Users className="i" aria-hidden /><span>{v.personas === 1 ? '1 persona confirmada' : `${v.personas} personas confirmadas`}</span></p>}
        </div>
      </div></header>
      <div className="hoja">
        {v.canciones.length === 0 && <section className="gente"><h2>Aún no hay canciones</h2><p className="mut">Cuando las pidan saldrán aquí, en este mismo enlace.</p></section>}
        {fijas.length > 0 && <section className="gente"><div className="gente-cab"><h2><Pin className="i" aria-hidden />Tiene que sonar</h2></div><ul>{fijas.map(fila)}</ul></section>}
        {v.no.length > 0 && <section className="nosuena"><h2><Ban className="i" aria-hidden />Que no suene</h2><p>{v.no.join(', ')}</p></section>}
        {resto.length > 0 && <section className="gente"><div className="gente-cab"><h2>Las más pedidas</h2></div><ul>{resto.map(fila)}</ul></section>}
        {v.canciones.length > 0 && <p className="mut">Toca una canción cuando la hayas puesto. Solo lo ves tú.</p>}
        <p className="mut borrado">¿Eres DJ? <a href="/para-djs">Conoce XPEAK</a></p>
      </div>
      <div className={`toast${toast ? ' on' : ''}`} role="status">{toast}</div>
    </main>
  );
}
