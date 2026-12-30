import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { CalendarPlus, Check, Clock, MapPin } from 'lucide-react';
import Portada from './Portada';
import { PLANTILLA } from './plantillas';
import { calendario, fechaLarga, LIMITES, type DatosInvitacion, type IdPlantilla } from './reglas';
import { mayuscula } from './pieza';
import './privada.css';

export interface MiRespuesta { nombre: string; viene: boolean; acompanantes: number }
interface Props {
  plantilla: IdPlantilla;
  datos: DatosInvitacion;
  /** Vista previa del creador: se ve igual, pero no responde ni se tapa. */
  previa?: boolean;
  pasada?: boolean;
  mia?: MiRespuesta | null;
  url?: string;
  responder?: (r: MiRespuesta & { web: string; ms: number }) => Promise<MiRespuesta>;
  /** Lo que va debajo de la respuesta: las canciones. */
  extra?: ReactNode;
}

function CuentaAtras({ fecha, hora }: { fecha: string; hora: string }) {
  const fin = new Date(`${fecha}T${hora || '12:00'}`).getTime();
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (isNaN(fin) || fin <= ahora) return null;
  const s = Math.floor((fin - ahora) / 1000);
  const partes: [number, string, string][] = [[Math.floor(s / 86400), 'día', 'días'], [Math.floor(s / 3600) % 24, 'hora', 'horas'], [Math.floor(s / 60) % 60, 'min', 'min'], [s % 60, 'seg', 'seg']];
  return (
    <section>
      <h2>Cuenta atrás</h2>
      <div className="cd" role="timer" aria-live="off">{partes.map(([n, uno, varios], i) => <div key={i}><b>{n}</b><span>{n === 1 ? uno : varios}</span></div>)}</div>
    </section>
  );
}

export function descargar(nombre: string, texto: string, tipo: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
  a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function Invitacion({ plantilla, datos, previa, pasada, mia, url = '', responder, extra }: Props) {
  const tema = PLANTILLA[plantilla].tema as CSSProperties;
  return (
    <article className={`inv${previa ? '' : ' suelta'}`} style={tema}>
      <Portada key={plantilla} plantilla={plantilla} datos={datos} viva cerrada={!previa} />
      {datos.mensaje.trim() && <section><p style={{ fontSize: 19, whiteSpace: 'pre-line' }}>{datos.mensaje}</p></section>}
      {datos.fecha && <CuentaAtras fecha={datos.fecha} hora={datos.hora} />}
      <section>
        <h2>Dónde y cuándo</h2>
        <div className="dat"><Clock className="i" aria-hidden /><div><b>{mayuscula(fechaLarga(datos.fecha)) || 'Fecha por poner'}</b>A las {datos.hora || '--:--'}</div></div>
        <div className="dat"><MapPin className="i" aria-hidden /><div><b>{datos.lugar || 'Lugar por poner'}</b></div></div>
        <a className="ib" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(datos.lugar)}`}>
          <MapPin className="i" aria-hidden />Abrir en Google Maps
        </a>
        <button type="button" className="ib o" disabled={previa && !datos.fecha}
          onClick={() => descargar('invitacion.ics', calendario(datos, url || 'https://xpeak.es/i/previa'), 'text/calendar')}>
          <CalendarPlus className="i" aria-hidden />Guardar en mi calendario
        </button>
      </section>
      {pasada
        ? <section><h2>Esta fiesta ya pasó</h2><p>Gracias por asomarte.</p></section>
        : <Responder admite={datos.acompanantes} mia={mia ?? null} responder={responder} />}
      {extra}
      <p className="pie">Invitación creada en {previa ? 'XPEAK' : <a href="/invitaciones" target="_blank" rel="noopener">XPEAK</a>}</p>
    </article>
  );
}

function Responder({ admite, mia, responder }: { admite: boolean; mia: MiRespuesta | null; responder?: Props['responder'] }) {
  const [hecha, setHecha] = useState(mia);
  const [editando, setEditando] = useState(!mia);
  const [nombre, setNombre] = useState(mia?.nombre ?? '');
  const [n, setN] = useState(mia?.acompanantes ?? 0);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState<boolean | null>(null);
  const abierta = useRef(Date.now());
  const trampa = useRef<HTMLInputElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  const mandar = async (viene: boolean) => {
    if (!responder || enviando !== null) return;
    if (nombre.trim().length < 2) { setError('Escribe tu nombre para que sepan quién eres.'); campo.current?.focus(); return; }
    setError(''); setEnviando(viene);
    try {
      const r = await responder({ nombre, viene, acompanantes: viene ? n : 0, web: trampa.current?.value ?? '', ms: Date.now() - abierta.current });
      setHecha(r); setEditando(false);
      requestAnimationFrame(() => titulo.current?.focus());
    } catch (e) { setError((e as Error).message); } finally { setEnviando(null); }
  };

  if (hecha && !editando) return (
    <section>
      <h2 ref={titulo} tabIndex={-1} style={{ outline: 'none' }}>{hecha.viene ? 'Te esperamos' : 'Gracias por avisar'}</h2>
      <p>{hecha.viene ? `Confirmado: ${hecha.nombre}${hecha.acompanantes ? ` y ${hecha.acompanantes} más` : ''}.` : `${hecha.nombre}, se lo hemos dicho a quien organiza.`}</p>
      <button type="button" className="ib o" onClick={() => setEditando(true)}>Cambiar mi respuesta</button>
    </section>
  );
  return (
    <section>
      <h2>¿Vienes?</h2>
      <form noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); void mandar(true); }}>
        <input ref={trampa} className="tr" name="web" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label style={{ fontWeight: 600 }}>Tu nombre
          <input ref={campo} className="in" value={nombre} onChange={e => setNombre(e.target.value)} maxLength={LIMITES.invitado} autoComplete="name" readOnly={!responder} tabIndex={responder ? undefined : -1} aria-invalid={!!error} />
        </label>
        {admite && (
          <div className="step"><span>Acompañantes</span><div>
            <button type="button" aria-label="Quitar uno" disabled={!responder} onClick={() => setN(x => Math.max(0, x - 1))}>−</button>
            <b aria-live="polite">{n}</b>
            <button type="button" aria-label="Añadir uno" disabled={!responder} onClick={() => setN(x => Math.min(LIMITES.acompanantes, x + 1))}>+</button>
          </div></div>
        )}
        <p role="alert" style={{ fontWeight: 600, minHeight: 24, marginTop: 8 }}>{error}</p>
        <button className="ib" disabled={enviando !== null} tabIndex={responder ? undefined : -1}><Check className="i" aria-hidden />{enviando === true ? 'Enviando…' : 'Sí, voy'}</button>
        <button type="button" className="ib o" disabled={enviando !== null} tabIndex={responder ? undefined : -1} onClick={() => void mandar(false)}>{enviando === false ? 'Enviando…' : 'No puedo ir'}</button>
      </form>
      <p style={{ fontSize: 14, marginTop: 14 }}>Tu respuesta solo la ve quien organiza y se borra 30 días después de la fiesta. {responder ? <a href="/privacidad" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>Privacidad</a> : 'Privacidad'}</p>
    </section>
  );
}
