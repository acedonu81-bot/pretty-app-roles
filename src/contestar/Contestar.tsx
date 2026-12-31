import { useCallback, useEffect, useRef, useState } from 'react';
import { Listo, Mensaje, Reloj } from '../mi-fiesta/iconos';
import { euros } from '../mi-fiesta/reglas';
import { fechaLarga, mayuscula } from '../mi-fiesta/textos';
import { leerHoras, leerPrecio, NOTA_MAX } from '../../supabase/functions/_shared/contestarReglas';
import { llamar, type Fallo, type Respuesta, type Solicitud } from './api';
import { Gente, Musica } from './iconos';

const PANEL = '/dashboard?view=flashbooking&tab=solicitudes';
const EXTRAS = [['sonido', 'Llevo el sonido'], ['luces', 'Llevo luces']] as const;

/** Una foto del tipo de fiesta: se sabe qué es antes de leer. */
function foto(tipo: string): string {
  if (/boda|pedida/i.test(tipo)) return '/images/pexels/1024993-hero.jpg';
  if (/nochevieja|navidad/i.test(tipo)) return '/images/pexels/1540406.jpg';
  if (/cumple|privada|despedida|comuni|bautizo|gradua/i.test(tipo)) return '/images/pexels/544961.jpg';
  return '/images/pexels/1105666.jpg';
}
const de = (s: Solicitud) => `${s.tipo || 'Fiesta'}${s.cliente ? ` de ${s.cliente}` : ''}`;
const quien = (s: Solicitud) => s.cliente || 'El cliente';
const horasTexto = (h: number) => `${euros(h)} ${h === 1 ? 'hora' : 'horas'}`;

function Cabecera({ s, titulo, children }: { s: Solicitud; titulo?: string; children?: React.ReactNode }) {
  return (
    <header className="cab">
      <img src={foto(s.tipo)} alt="" />
      <p className="logo">XPEAK</p>
      {s.muestra && <p className="muestra">Muestra: no se avisa a nadie</p>}
      <div className="tt">
        {children}
        <h1 className={(titulo ?? de(s)).length > 24 ? 'l' : ''}>{titulo ?? de(s)}</h1>
        <p>{[s.fecha ? mayuscula(fechaLarga(s.fecha)) : 'Fecha por confirmar', s.lugar].filter(Boolean).join(' · ')}</p>
      </div>
    </header>
  );
}

export default function Contestar({ t }: { t: string }) {
  const [s, setS] = useState<Solicitud | null>(null);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const [cambia, setCambia] = useState(false);
  const [ocupado, setOcupado] = useState<'puedo' | 'nopuedo' | null>(null);
  const [aviso, setAviso] = useState('');
  const enCurso = useRef(false);

  const recibe = useCallback((r: Respuesta) => { if (r.ok === false) setFallo(r.motivo); else { setS(r); setFallo(null); } }, []);
  const abrir = useCallback(async () => {
    setFallo(null);
    if (!t) { setFallo('invalido'); return; }
    recibe(await llamar(t, 'ver'));
  }, [t, recibe]);
  useEffect(() => { void abrir(); }, [abrir]);
  useEffect(() => { if (s) document.title = `${de(s)} | XPEAK`; }, [s]);
  useEffect(() => { if (!aviso) return; const r = setTimeout(() => setAviso(''), 5000); return () => clearTimeout(r); }, [aviso]);
  // Al volver a la página ya contestada: puede que el cliente haya elegido mientras tanto.
  const quieta = !!s && s.estado !== 'abierta' && !cambia;
  useEffect(() => {
    if (!quieta) return;
    const mira = async () => { if (!document.hidden && !enCurso.current) { const r = await llamar(t, 'ver'); if (r.ok && !enCurso.current) setS(r); } };
    document.addEventListener('visibilitychange', mira);
    return () => document.removeEventListener('visibilitychange', mira);
  }, [quieta, t]);

  const manda = async (accion: 'puedo' | 'nopuedo', extra?: Record<string, unknown>) => {
    if (enCurso.current) return; // doble toque
    enCurso.current = true; setOcupado(accion); setAviso('');
    try {
      const r = await llamar(t, accion, extra);
      if (r.ok === false) {
        if (r.motivo === 'red' || r.motivo === 'error') setAviso('No ha llegado, puede ser la conexión. Toca otra vez.');
        else if (r.motivo === 'datos') setAviso('Revisa el precio y las horas.');
        else setFallo(r.motivo);
        return;
      }
      setS(r); setCambia(false); window.scrollTo(0, 0);
      if (r.aviso === 'sin_plan') setAviso('Para contestar que puedes necesitas un plan.');
    } finally { enCurso.current = false; setOcupado(null); }
  };

  if (fallo) return <Fuera que={fallo} reintenta={() => void abrir()} />;
  if (!s) return <main className="crema"><p className="logo">XPEAK</p><p className="late" role="status">Abriendo la solicitud…</p></main>;
  const avisado = <p className={`aviso ${aviso ? 'on' : ''}`} role="status">{aviso}</p>;
  if (s.estado === 'abierta' || cambia) return <>{avisado}<Formulario s={s} ocupado={ocupado} manda={manda} deja={cambia ? () => setCambia(false) : undefined} /></>;
  return <>{avisado}<Hecho s={s} ocupado={ocupado} cambia={() => { setCambia(true); window.scrollTo(0, 0); }} nopuedo={() => void manda('nopuedo')} /></>;
}

interface PropsF { s: Solicitud; ocupado: string | null; manda: (a: 'puedo' | 'nopuedo', e?: Record<string, unknown>) => void; deja?: () => void }
function Formulario({ s, ocupado, manda, deja }: PropsF) {
  const [precio, setPrecio] = useState(String(s.precio ?? s.precioFicha ?? ''));
  const [horas, setHoras] = useState(String(s.horasPuestas ?? s.horas ?? '').replace('.', ','));
  const [incluye, setIncluye] = useState(s.incluye);
  const [nota, setNota] = useState(s.nota);
  const [conNota, setConNota] = useState(!!s.nota);
  const caja = useRef<HTMLInputElement>(null);
  const p = leerPrecio(precio), h = leerHoras(horas);
  // Sin plan no puede decir que sí, pero sí que no. Si ya dijo que sí, puede cambiar el precio.
  const sinPlan = s.sinPlan && s.estado !== 'puede';
  const datos = [
    [Reloj, s.horario && mayuscula(s.horario)], [Gente, s.personas && `${mayuscula(s.personas)} personas`], [Musica, s.musica],
  ] as const;

  const puedo = () => {
    if (!p) { caja.current?.focus(); return; }
    if (h === undefined) return;
    manda('puedo', { precio: p, horas, incluye, nota: nota.trim() });
  };

  return (
    <main className="hoja">
      <Cabecera s={s}>{!deja && <span className="busca">{s.pro ? `${s.pro}, te piden precio` : 'Te piden precio'}</span>}</Cabecera>
      <div className="cuerpo">
        {!deja && <>
          <ul className="datos">{datos.map(([I, x], i) => x && <li key={i}><I />{x}</li>)}</ul>
          {s.mensaje && <blockquote><Mensaje /><span>{s.mensaje}</span></blockquote>}
        </>}
        {sinPlan ? (
          <section className="plan">
            <h2>Para contestar a los clientes necesitas un plan</h2>
            <p>Con Profesional contestas a todas las solicitudes que te lleguen.</p>
          </section>
        ) : (
          <section className="oferta">
            <div className="fila">
              <label className="precio"><span>Tu precio total</span>
                <b><input ref={caja} type="text" inputMode="numeric" enterKeyHint="done" autoComplete="off" maxLength={6} value={precio} placeholder="0"
                  onChange={e => setPrecio(e.target.value.replace(/\D/g, ''))} />€</b>
              </label>
              <label className={`horas ${h === undefined ? 'mal' : ''}`}><span>Para</span>
                <b><input type="text" inputMode="decimal" enterKeyHint="done" autoComplete="off" maxLength={4} value={horas} aria-label="Horas que cubre el precio"
                  onChange={e => setHoras(e.target.value.replace(/[^\d.,]/g, ''))} />{h === 1 ? 'hora' : 'horas'}</b>
              </label>
            </div>
            {h === undefined && <p className="error" role="alert">Pon entre media hora y 24 horas.</p>}
            {s.musica_equipo && (
              <div className="extras">{EXTRAS.map(([k, x]) => {
                const on = incluye.includes(k);
                return <button key={k} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => setIncluye(l => (on ? l.filter(y => y !== k) : [...l, k]))}><i><Listo /></i>{x}</button>;
              })}</div>
            )}
            {conNota
              ? <textarea rows={2} maxLength={NOTA_MAX} value={nota} autoFocus={!s.nota} aria-label="Algo más que deba saber" placeholder="La hora extra son 60 €, llevo micro…" onChange={e => setNota(e.target.value)} />
              : <button type="button" className="enlace" onClick={() => setConNota(true)}>Añadir una nota</button>}
          </section>
        )}
      </div>
      <footer className="pie">
        {sinPlan
          ? <a className="oro" href="/dashboard?view=subscription">Ver planes</a>
          : <button type="button" className="oro" disabled={!!ocupado} onClick={puedo}>{ocupado === 'puedo' ? 'Enviando…' : !p ? 'Pon tu precio' : deja && s.estado === 'puede' ? `Cambiar a ${euros(p)} €` : `Sí, puedo por ${euros(p)} €`}</button>}
        {deja
          ? <button type="button" className="no" disabled={!!ocupado} onClick={deja}>Dejarlo como está</button>
          : <button type="button" className="no" disabled={!!ocupado} onClick={() => manda('nopuedo')}>{ocupado === 'nopuedo' ? 'Enviando…' : 'No puedo'}</button>}
      </footer>
    </main>
  );
}

function Hecho({ s, ocupado, cambia, nopuedo }: { s: Solicitud; ocupado: string | null; cambia: () => void; nopuedo: () => void }) {
  const precio = s.precio ? `${euros(s.precio)} €` : '';
  if (s.estado === 'puede') return (
    <main className="hoja si">
      <Cabecera s={s} titulo={`${quien(s)} ya puede ver tu precio`}><span className="sello"><Listo />{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span></Cabecera>
      <div className="cuerpo">
        <section className="puesto">
          <b>{precio}</b>
          <span>{[s.horasPuestas && `por ${horasTexto(s.horasPuestas)}`, s.incluye.length > 0 && `con ${s.incluye.join(' y ')}`].filter(Boolean).join(', ') || 'en total'}</span>
          {s.nota && <p>{s.nota}</p>}
        </section>
        <p className="luego">Lo compara con el de los demás. <strong>Si te elige, te avisamos.</strong></p>
        {s.rapida && <p className="rapida"><Reloj />Has contestado en menos de una hora: suma para tu distintivo Respuesta Rápida.</p>}
      </div>
      <footer className="pie">
        <button type="button" className="oro claro" onClick={cambia}>Cambiar mi precio</button>
        <div className="dos"><button type="button" className="no" disabled={!!ocupado} onClick={nopuedo}>{ocupado ? 'Enviando…' : 'Al final no puedo'}</button><a className="no" href={PANEL}>Ir a mi panel</a></div>
      </footer>
    </main>
  );
  const [titulo, texto, boton] = s.estado === 'nopuede' ? [
    'Apuntado: no puedes', `Gracias por contestar, así ${s.cliente || 'el cliente'} no se queda esperando.`,
    s.sinPlan ? <a className="oro claro" href={PANEL}>Ir a mi panel</a> : <button type="button" className="oro claro" onClick={cambia}>Me he equivocado, sí puedo</button>,
  ] : s.estado === 'elegida' ? [
    s.confirmada ? 'La fiesta es tuya' : `${quien(s)} te ha elegido`,
    s.confirmada ? 'Está cerrada. Lo que falte por hablar, en el chat.' : `${precio ? `Con tu precio de ${precio}. ` : ''}Falta que aceptes en el chat para cerrarla.`, <a className="oro" href="/dashboard?view=messages">Abrir el chat</a>,
  ] : s.estado === 'pasada' ? [
    'Esta fiesta ya ha pasado', 'Ya no se puede contestar.', <a className="oro claro" href={PANEL}>Ir a mi panel</a>,
  ] : [
    'Esta ya está cerrada', `${quien(s)} ya tiene a alguien o ha retirado la solicitud.`, <a className="oro claro" href={PANEL}>Ver mis solicitudes</a>,
  ];
  return (
    <main className="hoja si">
      <Cabecera s={s}>{s.estado === 'elegida' && <span className="sello"><Listo />{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>}</Cabecera>
      <div className="cuerpo"><h2 className="grande">{titulo}</h2><p className="luego">{texto}</p></div>
      <footer className="pie">{boton}</footer>
    </main>
  );
}

function Fuera({ que, reintenta }: { que: Fallo; reintenta: () => void }) {
  const panel = <a className="oro" href={PANEL}>Ir a mis solicitudes</a>;
  const [titulo, texto, accion] = que === 'invalido' ? ['Este enlace ya no sirve', 'Abre el último correo o WhatsApp de esa solicitud, o contesta desde tu panel.', panel]
    : que === 'caducado' ? ['Esta solicitud ya es antigua', 'Mira en tu panel las que siguen abiertas.', panel]
    : que === 'apagado' ? ['Contesta desde tu panel', 'La solicitud está en tus solicitudes.', panel]
    : ['No se ha podido abrir', 'Puede ser la conexión. La solicitud sigue ahí.', <button type="button" className="oro" onClick={reintenta}>Probar otra vez</button>];
  return <main className="crema"><p className="logo">XPEAK</p><h1>{titulo}</h1><p>{texto}</p>{accion}</main>;
}
