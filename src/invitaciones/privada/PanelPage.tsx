import { seCobra } from '../cobro';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Bell, Copy, Download, Eye, KeyRound, Pencil, Power, Share2, X } from 'lucide-react';
import Portada from '../Portada';
import Formulario, { irAlCampo, type Error as Fallo } from '../Formulario';
import { descargar } from '../Invitacion';
import { ErrorInvitacion, llamar, mensajeDe } from '../api';
import { correoValido, csvInvitados, cuentaInvitados, fechaLarga, titulo, type DatosInvitacion, type FilaRespuesta, type IdPlantilla } from '../reglas';
import { mayuscula } from '../pieza';
import { medir } from '../medir';
import { leerLlaves, ponerLlave, quitarLlave } from './llaves';
import '../venta.css';
import '../privada.css';

interface Panel {
  codigo: string; estado: 'activa' | 'desactivada'; plantilla: IdPlantilla; datos: DatosInvitacion;
  visitas: number; borrar_el: string; respuestas: (FilaRespuesta & { id: string })[]; conceptos: string[];
}
const wa = (t: string) => `https://wa.me/?text=${encodeURIComponent(t)}`;

export default function PanelPage() {
  const [llave, setLlave] = useState(() => leerLlaves()[0]?.llave ?? null);
  return llave ? <ConLlave key={llave} llave={llave} cambiar={setLlave} /> : <Entrar />;
}

function Entrar({ aviso }: { aviso?: string }) {
  const [correo, setCorreo] = useState('');
  const [estado, setEstado] = useState<'' | 'enviando' | 'enviado'>('');
  const [error, setError] = useState('');
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!correoValido(correo)) return setError('Revisa tu correo.');
    setEstado('enviando'); setError('');
    try { await llamar('panel', { accion: 'recuperar', correo }); setEstado('enviado'); } catch (x) { setError(mensajeDe(x)); setEstado(''); }
  };
  return (
    <main className="box">
      <h1>Mis invitaciones</h1>
      {estado === 'enviado'
        ? <p role="status">Si ese correo tiene alguna invitación, te acaba de llegar el botón para entrar. Mira también en spam.</p>
        : (
          <form onSubmit={enviar} noValidate>
            <p style={{ marginBottom: 20 }}>{aviso ?? 'Se entra con el botón del correo que te mandamos al crearla. Si no lo encuentras, te lo enviamos otra vez.'}</p>
            <label className="l">El correo que pusiste al crearla<input type="email" inputMode="email" autoComplete="email" value={correo} onChange={e => setCorreo(e.target.value)} /></label>
            <p className="err" role="alert">{error}</p>
            <button className="btn full" disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviarme el enlace'}</button>
          </form>
        )}
      <p style={{ marginTop: 28 }}><a href="/invitaciones">Crear una invitación</a></p>
    </main>
  );
}

function ConLlave({ llave, cambiar }: { llave: string; cambiar: (l: string | null) => void }) {
  const [p, setP] = useState<Panel | null>(null);
  const [fin, setFin] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [editando, setEditando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const reloj = useRef<number>();
  const [nueva] = useState(() => new URLSearchParams(window.location.search).has('nueva'));
  const avisar = (t: string) => { setToast(t); window.clearTimeout(reloj.current); reloj.current = window.setTimeout(() => setToast(''), 2600); };

  const pedir = useCallback(async (cuerpo: Record<string, unknown>) => {
    const r = await llamar<Panel>('panel', { llave, ...cuerpo });
    setP(r); return r;
  }, [llave]);
  const cargar = useCallback(() => pedir({ accion: 'ver' }).then(r => { ponerLlave(llave, titulo(r.datos)); setError(''); }).catch(e => {
    if (e instanceof ErrorInvitacion && e.estado === 401) { quitarLlave(llave); setFin(e.message); } else setError(mensajeDe(e));
  }), [pedir, llave]);

  useEffect(() => {
    if (nueva) window.history.replaceState(null, '', window.location.pathname);
    void cargar();
    // Al volver de WhatsApp, la lista se pone al día sola.
    const f = () => { if (document.visibilityState === 'visible') void cargar(); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [cargar, nueva]);

  const hacer = async (cuerpo: Record<string, unknown>, hecho: string) => {
    if (ocupado) return;
    setOcupado(true);
    try { await pedir(cuerpo); avisar(hecho); } catch (e) { avisar(mensajeDe(e)); } finally { setOcupado(false); }
  };

  if (fin) return <Entrar aviso={fin} />;
  if (!p) return <main className="box">{error ? <><h1>No se ha podido abrir</h1><p>{error}</p><button className="btn" style={{ marginTop: 20 }} onClick={() => void cargar()}>Probar otra vez</button></> : <p role="status">Abriendo tu panel…</p>}</main>;
  if (editando) return <Editar p={p} guardar={d => pedir({ accion: 'editar', ...d })} cerrar={ok => { setEditando(false); window.scrollTo(0, 0); if (ok) avisar('Guardado. El enlace es el mismo.'); }} />;

  const d = p.datos, url = `${window.location.origin}/i/${p.codigo}`, n = cuentaInvitados(p.respuestas), activa = p.estado === 'activa';
  const otras = leerLlaves().filter(x => x.llave !== llave && x.titulo);
  return (
    <main className="w pan">
      {nueva && activa && <p className="all" role="status" style={{ background: '#FFD84D', borderRadius: 12, padding: '14px 18px' }}><b>Ya es tuya.</b> Mándala por WhatsApp. También te hemos enviado un correo con el botón para volver aquí.</p>}
      <div className="res all">
        <div style={{ width: 120, flex: 'none' }}><Portada plantilla={p.plantilla} datos={d} /></div>
        <div>
          <h1>{titulo(d)}</h1>
          <p className="mut" style={{ marginTop: 8 }}>{mayuscula(fechaLarga(d.fecha))}, {d.hora}<br />{d.lugar}</p>
          <p className={activa ? 'ok' : 'no'} style={{ marginTop: 6 }}>{activa ? 'Activa' : 'Desactivada: nadie puede abrirla'}</p>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
        <div className="num"><div><b>{n.personas}</b><span>{n.personas === 1 ? 'persona viene' : 'personas vienen'}</span></div><div><b>{n.si}</b><span>han dicho que sí</span></div><div><b>{n.no}</b><span>no pueden</span></div></div>
        {activa && (
          <div className="acts">
            <a className="btn" target="_blank" rel="noopener noreferrer" onClick={() => medir('compartida', '/i')} href={wa(`${titulo(d)}. Mira la invitación y dime si vienes: ${url}`)}><Share2 className="i" aria-hidden />Enviar</a>
            <button className="btn s" onClick={() => { medir('compartida', '/i'); (navigator.clipboard?.writeText(url) ?? Promise.reject()).then(() => avisar('Enlace copiado'), () => window.prompt('Copia el enlace:', url)); }}><Copy className="i" aria-hidden />Copiar enlace</button>
            <a className="btn s" target="_blank" rel="noopener noreferrer" href={wa(`Recuerda: ${titulo(d)}, el ${fechaLarga(d.fecha)} a las ${d.hora}. Si aún no has dicho si vienes, es un toque: ${url}`)}><Bell className="i" aria-hidden />Recordar</a>
            <a className="btn s" target="_blank" rel="noopener" href={url}><Eye className="i" aria-hidden />Verla</a>
          </div>
        )}
        <div className="acts">
          <button className="btn s" onClick={() => { setEditando(true); window.scrollTo(0, 0); }}><Pencil className="i" aria-hidden />Editar</button>
          <button className="btn s" disabled={ocupado} onClick={() => void hacer({ accion: 'estado', activa: !activa }, activa ? 'Desactivada' : 'Activa otra vez')}><Power className="i" aria-hidden />{activa ? 'Desactivar' : 'Activar'}</button>
        </div>
      </div>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 10 }}>
          <h2>Invitados</h2>
          {p.respuestas.length > 0 && <button className="btn s" style={{ minHeight: 44, padding: '0 14px' }} onClick={() => descargar('invitados.csv', csvInvitados(p.respuestas), 'text/csv;charset=utf-8')}><Download className="i" aria-hidden />Descargar</button>}
        </div>
        {p.respuestas.length === 0 && <p>Aún no ha respondido nadie. Manda el enlace por WhatsApp y aparecerán aquí.</p>}
        {p.respuestas.map(r => (
          <div className="li" key={r.id}>
            <span>{r.nombre}{r.acompanantes > 0 && <span className="mut"> y {r.acompanantes} más</span>}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 'none' }}>
              <span className={r.viene ? 'ok' : 'no'}>{r.viene ? 'Viene' : 'No puede'}</span>
              <button className="qt" aria-label={`Quitar a ${r.nombre}`} disabled={ocupado} onClick={() => { if (window.confirm(`¿Quitar a ${r.nombre} de la lista?`)) void hacer({ accion: 'quitar', respuesta: r.id }, 'Quitado de la lista'); }}><X className="i" aria-hidden /></button>
            </span>
          </div>
        ))}
      </div>
      <div className="all" style={{ borderTop: '1.5px solid #EFE6CB', paddingTop: 24 }}>
        <p className="mut">Tu invitación y la lista se borran solas el {fechaLarga(p.borrar_el)}. Te avisamos antes por correo.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', marginTop: 10, alignItems: 'center' }}>
          <button style={{ minHeight: 44, textDecoration: 'underline', fontWeight: 600, display: 'inline-flex', gap: 8, alignItems: 'center', textAlign: 'left' }} disabled={ocupado} onClick={async () => {
            if (!window.confirm('El enlace de tu correo dejará de valer y solo podrás entrar desde este navegador o pidiendo uno nuevo. ¿Seguimos?')) return;
            try { const r = await llamar<{ llave: string }>('panel', { accion: 'cambiar_llave', llave }); ponerLlave(r.llave, titulo(d)); cambiar(r.llave); } catch (e) { avisar(mensajeDe(e)); }
          }}><KeyRound className="i" aria-hidden />Anular los enlaces anteriores a este panel</button>
          <button className="peligro" disabled={ocupado} onClick={async () => {
            if (!window.confirm('Se borran la invitación y la lista de invitados para siempre' + (seCobra() ? ', sin devolución' : '') + '. ¿Borrar?')) return;
            try { await llamar('panel', { accion: 'borrar', llave }); quitarLlave(llave); cambiar(leerLlaves()[0]?.llave ?? null); } catch (e) { avisar(mensajeDe(e)); }
          }}>Borrar para siempre</button>
        </div>
        {otras.length > 0 && <><h2 style={{ marginTop: 34, fontSize: 24 }}>Tus otras invitaciones</h2>{otras.map(o => <div className="li" key={o.llave}><span>{o.titulo}</span><button className="btn s" style={{ minHeight: 44 }} onClick={() => { cambiar(o.llave); window.scrollTo(0, 0); }}>Abrir</button></div>)}</>}
      </div>
      <div className={`toast${toast ? ' on' : ''}`} role="status">{toast}</div>
    </main>
  );
}

function Editar({ p, guardar, cerrar }: { p: Panel; guardar: (d: { plantilla: IdPlantilla; datos: DatosInvitacion }) => Promise<unknown>; cerrar: (ok: boolean) => void }) {
  const [plantilla, setPlantilla] = useState(p.plantilla);
  const [datos, setDatos] = useState(p.datos);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const [guardando, setGuardando] = useState(false);
  const enviar = async () => {
    setGuardando(true); setFallo(null);
    try { await guardar({ plantilla, datos }); cerrar(true); } catch (e) {
      const campo = (e instanceof ErrorInvitacion && e.campo) || 'tipo';
      setFallo({ campo, error: mensajeDe(e) }); irAlCampo(campo); setGuardando(false);
    }
  };
  return (
    <main className="w ed">
      <div className="form"><h1>Editar</h1><Formulario plantilla={plantilla} elegir={setPlantilla} datos={datos} cambiar={d => { setFallo(null); setDatos(d); }} fallo={fallo} /></div>
      <div className="prev"><div><Portada plantilla={plantilla} datos={datos} viva /></div></div>
      <div className="barra"><button className="btn s" onClick={() => cerrar(false)}>Cancelar</button><button className="btn" disabled={guardando} onClick={() => void enviar()}>{guardando ? 'Guardando…' : 'Guardar'}</button></div>
    </main>
  );
}
