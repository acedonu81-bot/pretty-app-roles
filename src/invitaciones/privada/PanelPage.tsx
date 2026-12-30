import { seCobra } from '../cobro';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Bell, CalendarDays, ChevronRight, Download, Eye, KeyRound, Link2, ListMusic, MapPin, Pencil, Plus, Power, Search, Send, Settings2, Trash2, X } from 'lucide-react';
import Portada from '../Portada';
import { PLANTILLA } from '../plantillas';
import Formulario, { irAlCampo, type Error as Fallo } from '../Formulario';
import Invitacion, { descargar } from '../Invitacion';
import { ErrorInvitacion, llamar, mensajeDe } from '../api';
import { correoValido, csvInvitados, cuentaInvitados, fechaLarga, frase, hoyMadrid, titulo, type DatosInvitacion, type FilaRespuesta, type IdPlantilla } from '../reglas';
import { hacerPieza, mayuscula } from '../pieza';
import { medir } from '../medir';
import { leerLlaves, ponerLlave, quitarLlave } from './llaves';
import PideMusica from './PideMusica';
import CancionesPanel, { EnviarDj, useMusica } from './CancionesPanel';
import '../venta.css';
import '../privada.css';

interface Panel {
  codigo: string; estado: 'activa' | 'desactivada'; plantilla: IdPlantilla; datos: DatosInvitacion;
  visitas: number; borrar_el: string; respuestas: (FilaRespuesta & { id: string })[]; conceptos: string[];
  /** De una solicitud de profesional o de la web. */
  origen?: 'web' | 'solicitud';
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
  const [filtro, setFiltro] = useState<'todos' | 'si' | 'no'>('todos');
  const [busca, setBusca] = useState('');
  // Vuelve de entrar en su cuenta para mandar la lista por el chat.
  const [conDj] = useState(() => new URLSearchParams(window.location.search).has('dj'));
  const [ver, setVer] = useState<'gente' | 'musica'>(conDj ? 'musica' : 'gente');
  const { m: musica, error: errorMusica, pedir: pedirMusica, cargar: cargarMusica } = useMusica(llave);
  const [hoja, setHoja] = useState<null | 'dj' | 'ajustes' | 'llave' | 'borrar' | Panel['respuestas'][number]>(conDj ? 'dj' : null);
  const vistos = useRef<Set<string>>();
  const reloj = useRef<number>();
  const [nueva] = useState(() => new URLSearchParams(window.location.search).has('nueva'));
  const avisar = (t: string) => { setToast(t); window.clearTimeout(reloj.current); reloj.current = window.setTimeout(() => setToast(''), 2600); };

  const pedir = useCallback(async (cuerpo: Record<string, unknown>) => {
    const r = await llamar<Panel>('panel', { llave, ...cuerpo });
    // Si alguien responde con el panel abierto, se dice quién.
    const nuevos = vistos.current ? r.respuestas.filter(x => !vistos.current!.has(x.id)) : [];
    vistos.current = new Set(r.respuestas.map(x => x.id));
    setP(r);
    if (cuerpo.accion === 'ver' && nuevos.length) avisar(nuevos.length > 1 ? `${nuevos.length} respuestas nuevas` : `${nuevos[0].nombre} ${nuevos[0].viene ? 'viene' : 'no puede venir'}`);
    return r;
  }, [llave]);
  const cargar = useCallback(() => pedir({ accion: 'ver' }).then(r => { ponerLlave(llave, titulo(r.datos)); setError(''); }).catch(e => {
    if (e instanceof ErrorInvitacion && e.estado === 401) { quitarLlave(llave); setFin(e.message); } else setError(mensajeDe(e));
  }), [pedir, llave]);

  useEffect(() => {
    if (nueva || conDj) window.history.replaceState(null, '', window.location.pathname);
    void cargar();
    // Al volver de WhatsApp, la lista se pone al día sola.
    cargarMusica();
    const f = () => { if (document.visibilityState === 'visible') { void cargar(); cargarMusica(); } };
    document.addEventListener('visibilitychange', f);
    const cada = window.setInterval(f, 60_000);
    return () => { document.removeEventListener('visibilitychange', f); window.clearInterval(cada); };
  }, [cargar, cargarMusica, nueva, conDj]);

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
  const faltan = Math.round((Date.parse(d.fecha) - Date.parse(hoyMadrid())) / 864e5);
  const pasada = faltan < 0;
  const cuando = pasada ? 'Ya se ha celebrado' : faltan === 0 ? 'Es hoy' : faltan === 1 ? 'Es mañana' : `Faltan ${faltan} días`;
  const copiar = () => { medir('compartida', '/i'); (navigator.clipboard?.writeText(url) ?? Promise.reject()).then(() => avisar('Enlace copiado'), () => window.prompt('Copia el enlace:', url)); };
  const enviar = wa(`${titulo(d)}. Mira la invitación y dime si vienes: ${url}`);
  const vienen = p.respuestas.filter(r => r.viene), noVienen = p.respuestas.filter(r => !r.viene);
  const canciones = musica?.canciones.filter(c => c.estado !== 'fuera').length;
  const lista = (filtro === 'si' ? vienen : filtro === 'no' ? noVienen : p.respuestas).filter(r => sinTildes(r.nombre).includes(sinTildes(busca)));
  return (
    <main className="pan" style={PLANTILLA[p.plantilla].tema as CSSProperties}>
      <header className="cab">
        <div className="cab-in">
          <div className="cab-top">
            <a className="logo" href="/">XPEAK</a>
            <button className="redondo" aria-label="Ajustes" onClick={() => setHoja('ajustes')}><Settings2 className="i" aria-hidden /></button>
          </div>
          <div className="cab-cuerpo">
            <div className="cab-tx">
              <p className="cuando">{activa ? cuando : 'Desactivada'}</p>
              <h1><span className={`nom${p.plantilla === 'espejos' ? ' alto' : ''}`} style={{ fontSize: hacerPieza(d, false).cuerpo(...(ESTRECHAS.includes(p.plantilla) ? [36, 150] as const : [24, 92] as const)) }}>{d.nombre}</span> <span className="fra">{frase(d)}</span></h1>
              <p className="dato"><CalendarDays className="i" aria-hidden /><span>{mayuscula(fechaLarga(d.fecha))}<br />{d.hora}</span></p>
              <p className="dato"><MapPin className="i" aria-hidden /><span>{d.lugar}</span></p>
            </div>
            <a className="foto" href={url} target="_blank" rel="noopener" aria-label="Ver la invitación como un invitado"><Portada plantilla={p.plantilla} datos={d} /></a>
          </div>
        </div>
      </header>

      <div className="hoja">
        {nueva && activa && <p className="lista-ya" role="status"><b>Ya está lista.</b> Mándasela a tus invitados con el botón de abajo y aquí verás quién viene. En tu correo tienes el botón para volver a este panel.</p>}
        {!activa && <div className="parada" role="status"><p><b>Ahora nadie puede abrirla.</b> La lista sigue guardada.</p><button className="btn" disabled={ocupado} onClick={() => void hacer({ accion: 'estado', activa: true }, 'Activa otra vez')}>Activar</button></div>}

        <nav className="cuenta pest" aria-label="Partes del panel">
          <button aria-pressed={ver === 'gente'} onClick={() => setVer('gente')}><b>{n.personas}</b>{n.personas === 1 ? 'Viene' : 'Vienen'}</button>
          <button aria-pressed={ver === 'musica'} onClick={() => setVer('musica')}><b>{canciones ?? '…'}</b>{canciones === 1 ? 'Canción' : 'Canciones'}</button>
        </nav>

        {ver === 'musica' && <CancionesPanel llave={llave} m={musica} error={errorMusica} pedir={pedirMusica} cargar={cargarMusica} avisar={avisar} Hoja={Hoja} />}
        {ver === 'gente' && <>
        <nav className="hacer" aria-label="Acciones">
          <a target="_blank" rel="noopener" href={url}><Eye className="i" aria-hidden />Ver invitación</a>
          <button onClick={() => { setEditando(true); window.scrollTo(0, 0); }}><Pencil className="i" aria-hidden />Cambiar datos</button>
          {activa && !pasada && <a target="_blank" rel="noopener noreferrer" href={wa(`Recuerda: ${titulo(d)}, el ${fechaLarga(d.fecha)} a las ${d.hora}. Si aún no has dicho si vienes, es un toque: ${url}`)}><Bell className="i" aria-hidden />Enviar recordatorio</a>}
          {activa && <button onClick={copiar}><Link2 className="i" aria-hidden />Copiar enlace</button>}
        </nav>

        <section className="gente">
          <div className="gente-cab">
            <h2>Invitados</h2>
            {p.respuestas.length > 0 && <button className="suave" onClick={() => descargar('invitados.csv', csvInvitados(p.respuestas), 'text/csv;charset=utf-8')}><Download className="i" aria-hidden />Descargar lista</button>}
          </div>
          {p.respuestas.length === 0
            ? <div className="vacio"><div className="caras" aria-hidden>{[0, 1, 2, 3].map(i => <i key={i} className="cara hueca" />)}</div><p><b>Aún no ha respondido nadie</b><br />{activa ? 'Envía la invitación a tus invitados. Cuando contesten, saldrán aquí.' : 'Actívala para que puedan responder.'}</p></div>
            : <>
              <div className="filtro" role="group" aria-label="Qué respuestas ver">
                {([['todos', 'Todos', p.respuestas.length], ['si', 'Vienen', n.si], ['no', 'No pueden', n.no]] as const).map(([k, t, c]) =>
                  <button key={k} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{t} <b>{c}</b></button>)}
              </div>
              {p.respuestas.length > 10 && <label className="busca"><Search className="i" aria-hidden /><input type="search" aria-label="Buscar a un invitado" placeholder="Buscar por nombre" value={busca} onChange={e => setBusca(e.target.value)} /></label>}
              <ul>
                {lista.map(r => (
                  <li className="li" key={r.id}>
                    <Cara nombre={r.nombre} no={!r.viene} />
                    <span className="quien"><b>{r.nombre}</b><span className={r.viene ? 'ok' : 'no'}>{r.viene ? (r.acompanantes > 0 ? `Viene con ${r.acompanantes} más` : 'Viene') : 'No puede'}</span></span>
                    <button className="qt" aria-label={`Quitar a ${r.nombre}`} disabled={ocupado} onClick={() => setHoja(r)}><X className="i" aria-hidden /></button>
                  </li>
                ))}
              </ul>
              {lista.length === 0 && <p className="mut nadie">{busca ? 'No hay nadie con ese nombre.' : 'Nadie por ahora.'}</p>}
            </>}
        </section>

        {/* Quien llegó tras pedir un profesional ya está servido. */}
        {activa && !pasada && p.origen !== 'solicitud' && <PideMusica codigo={p.codigo} datos={d} />}

        {otras.length > 0 && <section className="gente"><h2>Tus otras invitaciones</h2><ul>{otras.map(o => <li key={o.llave}><button className="otra" onClick={() => { cambiar(o.llave); window.scrollTo(0, 0); }}><span>{o.titulo}</span><ChevronRight className="i" aria-hidden /></button></li>)}</ul></section>}
        </>}
        <p className="mut borrado">La invitación y la lista se borran solas el {fechaLarga(p.borrar_el)}. Te avisamos antes por correo.</p>
      </div>

      {ver === 'musica' && !!(canciones || musica?.no.length) && !pasada && <div className="enviar"><button className="btn full" onClick={() => setHoja('dj')}><ListMusic className="i" aria-hidden />Enviar las canciones al DJ</button></div>}
      {ver === 'gente' && activa && !pasada && <div className="enviar"><a className="btn full" target="_blank" rel="noopener noreferrer" onClick={() => medir('compartida', '/i')} href={enviar}><Send className="i" aria-hidden />Enviar la invitación por WhatsApp</a></div>}

      {hoja && typeof hoja === 'object' && (
        <Hoja titulo={`¿Quitar a ${hoja.nombre}?`} cerrar={() => setHoja(null)}>
          <p>Desaparece de tu lista. Si vuelve a abrir la invitación, puede responder otra vez.</p>
          <button className="btn full rojo" disabled={ocupado} onClick={() => { const id = hoja.id; setHoja(null); void hacer({ accion: 'quitar', respuesta: id }, 'Quitado de la lista'); }}>Quitar de la lista</button>
          <button className="btn s full" onClick={() => setHoja(null)}>Cancelar</button>
        </Hoja>
      )}
      {hoja === 'dj' && musica && <Hoja titulo="Enviar al DJ" cerrar={() => setHoja(null)}><EnviarDj m={musica} pedir={pedirMusica} datos={d} avisar={avisar} Cara={Cara} /></Hoja>}
      {hoja === 'ajustes' && (
        <Hoja titulo="Ajustes" cerrar={() => setHoja(null)}>
          <a className="fila" href="/invitaciones/crear"><Plus className="i" aria-hidden /><span><b>Crear otra invitación</b></span></a>
          <button className="fila" disabled={ocupado} onClick={() => { setHoja(null); void hacer({ accion: 'estado', activa: !activa }, activa ? 'Desactivada' : 'Activa otra vez'); }}><Power className="i" aria-hidden /><span><b>{activa ? 'Desactivar' : 'Activar'}</b>{activa ? 'Nadie podrá abrirla hasta que la actives otra vez.' : 'Se podrá abrir otra vez con el mismo enlace.'}</span></button>
          <button className="fila" onClick={() => setHoja('llave')}><KeyRound className="i" aria-hidden /><span><b>Cerrar los accesos anteriores</b>Por si alguien más tiene tus enlaces.</span></button>
          <button className="fila peligro" onClick={() => setHoja('borrar')}><Trash2 className="i" aria-hidden /><span><b>Borrar para siempre</b>La invitación y la lista de invitados.</span></button>
        </Hoja>
      )}
      {hoja === 'llave' && (
        <Hoja titulo="¿Cerrar los accesos anteriores?" cerrar={() => setHoja(null)}>
          <p>El botón de tu correo y el enlace del DJ dejarán de valer. Podrás entrar desde este navegador o pidiendo un enlace nuevo.</p>
          <button className="btn full" disabled={ocupado} onClick={async () => {
            setOcupado(true);
            try { const r = await llamar<{ llave: string }>('panel', { accion: 'cambiar_llave', llave }); ponerLlave(r.llave, titulo(d)); cambiar(r.llave); } catch (e) { setHoja(null); avisar(mensajeDe(e)); setOcupado(false); }
          }}>Cerrar los accesos</button>
          <button className="btn s full" onClick={() => setHoja(null)}>Cancelar</button>
        </Hoja>
      )}
      {hoja === 'borrar' && (
        <Hoja titulo="¿Borrar para siempre?" cerrar={() => setHoja(null)}>
          <p>Se borran la invitación y la lista de invitados{seCobra() ? ', sin devolución' : ''}. No se puede deshacer.</p>
          <button className="btn full rojo" disabled={ocupado} onClick={async () => {
            setOcupado(true);
            try { await llamar('panel', { accion: 'borrar', llave }); quitarLlave(llave); cambiar(leerLlaves()[0]?.llave ?? null); } catch (e) { setHoja(null); avisar(mensajeDe(e)); setOcupado(false); }
          }}>Borrar la invitación</button>
          <button className="btn s full" onClick={() => setHoja(null)}>Cancelar</button>
        </Hoja>
      )}
      <div className={`toast${toast ? ' on' : ''}`} role="status">{toast}</div>
    </main>
  );
}

/** Diseños con letra estrecha: el nombre puede ir más grande. */
const ESTRECHAS: IdPlantilla[] = ['espejos', 'marquesina', 'embarque'];
const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/** Inicial del invitado, siempre con el mismo color. */
function Cara({ nombre, no }: { nombre: string; no?: boolean }) {
  const tono = [...nombre].reduce((t, c) => t + (c.codePointAt(0) ?? 0), 0) % 5;
  return <i className={`cara c${tono}${no ? ' ausente' : ''}`} aria-hidden>{[...nombre.trim()][0]?.toUpperCase()}</i>;
}

/** Hoja que sube desde abajo en el móvil. `dialog` ya trae el foco dentro y la tecla Escape. */
function Hoja({ titulo: t, cerrar, children }: { titulo: string; cerrar: () => void; children: ReactNode }) {
  const caja = useRef<HTMLDialogElement>(null);
  useEffect(() => { const c = caja.current; if (c && !c.open) c.showModal?.(); return () => c?.close?.(); }, []);
  return (
    <dialog ref={caja} className="sube" aria-label={t} onCancel={e => { e.preventDefault(); cerrar(); }} onClick={e => { if (e.target === e.currentTarget) cerrar(); }}>
      <div><div className="sube-cab"><h2>{t}</h2><button className="redondo" aria-label="Cerrar" onClick={cerrar}><X className="i" aria-hidden /></button></div>{children}</div>
    </dialog>
  );
}

function Editar({ p, guardar, cerrar }: { p: Panel; guardar: (d: { plantilla: IdPlantilla; datos: DatosInvitacion }) => Promise<unknown>; cerrar: (ok: boolean) => void }) {
  const [plantilla, setPlantilla] = useState(p.plantilla);
  const [datos, setDatos] = useState(p.datos);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [viendo, setViendo] = useState(false);
  const enviar = async () => {
    setGuardando(true); setFallo(null);
    try { await guardar({ plantilla, datos }); cerrar(true); } catch (e) {
      const campo = (e instanceof ErrorInvitacion && e.campo) || 'tipo';
      setFallo({ campo, error: mensajeDe(e) }); setViendo(false); irAlCampo(campo); setGuardando(false);
    }
  };
  return (
    <main className={`w ed${viendo ? ' ver' : ''}`}>
      <div className="form"><div className="ed-cab"><h1>Editar</h1><button className="suave" onClick={() => cerrar(false)}>Cancelar</button></div><Formulario plantilla={plantilla} elegir={setPlantilla} datos={datos} cambiar={d => { setFallo(null); setDatos(d); }} fallo={fallo} /></div>
      <div className="prev"><div><div className="phone"><div className="scroll" tabIndex={0} aria-label="Vista previa"><Invitacion plantilla={plantilla} datos={datos} previa /></div></div></div></div>
      <div className="barra"><button className="btn s solo-m" onClick={() => { setViendo(v => !v); window.scrollTo(0, 0); }}>{viendo ? <Pencil className="i" aria-hidden /> : <Eye className="i" aria-hidden />}{viendo ? 'Editar' : 'Ver'}</button><button className="btn" disabled={guardando} onClick={() => void enviar()}>{guardando ? 'Guardando…' : 'Guardar'}</button></div>
    </main>
  );
}
