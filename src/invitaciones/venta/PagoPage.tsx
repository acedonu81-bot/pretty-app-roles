import { useEffect, useState, type FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import Cabecera from './Cabecera';
import Portada from '../Portada';
import { irAlCampo, type Error } from '../Formulario';
import { ErrorInvitacion, llamar, mensajeDe } from '../api';
import { guardarBorrador, leerBorrador, olvidarBorrador } from '../borrador';
import { correoValido, euros, fechaLarga, hoyMadrid, PRECIO_INVITACION, titulo, validarDatos } from '../reglas';
import { mayuscula } from '../pieza';
import { seCobra } from '../cobro';
import { ponerLlave } from '../privada/llaves';
import { medir } from '../medir';
import '../comun.css';

/** Último paso: el correo y, si algún día se cobra (cobro.ts), el pago. */
export default function PagoPage() {
  const cobra = seCobra();
  const [q] = useSearchParams();
  const [b] = useState(leerBorrador);
  const [correo, setCorreo] = useState(b.correo);
  const [acepta, setAcepta] = useState(false);
  const [fallo, setFallo] = useState<Error | null>(null);
  const [abriendo, setAbriendo] = useState(false);
  const [porCorreo, setPorCorreo] = useState(false);
  const valida = validarDatos(b.datos, hoyMadrid()).ok;
  useEffect(() => { if (valida) medir('llega_final'); }, [valida]);
  // Al volver atrás desde Stripe el navegador puede recuperar la página con el botón parado.
  useEffect(() => { const f = () => setAbriendo(false); window.addEventListener('pageshow', f); return () => window.removeEventListener('pageshow', f); }, []);
  if (porCorreo) return (
    <div className="iv"><Cabecera /><main className="box" role="status"><h1>Tu invitación ya está creada</h1><p>Te mandamos un correo con el botón para entrar a tu panel.</p><p style={{ marginTop: 20 }}><a className="btn s" href="/mis-invitaciones">No me ha llegado el correo</a></p></main></div>
  );
  if (!valida) return <Navigate to="/invitaciones/crear" replace />;

  const pagar = async (e: FormEvent) => {
    e.preventDefault();
    if (abriendo) return;
    const mal = (campo: string, error: string) => { setFallo({ campo, error }); irAlCampo(campo); };
    if (!correoValido(correo)) return mal('correo', 'Escribe tu correo: ahí te mandamos la llave de tu panel.');
    if (cobra && !acepta) return mal('acepta', 'Marca la casilla para poder activarla ya.');
    setFallo(null); setAbriendo(true);
    guardarBorrador({ ...b, correo });
    try {
      const r = await llamar<{ url?: string; estado?: string; llave?: string }>('compra', { accion: 'crear', intento: b.intento, plantilla: b.plantilla, datos: b.datos, origen: b.origen, correo, acepta, extras: [] });
      if (r.url) return window.location.assign(r.url);
      olvidarBorrador();
      if (!r.llave) return setPorCorreo(true);
      ponerLlave(r.llave);
      window.location.replace('/mis-invitaciones?nueva=1');
    } catch (err) {
      setAbriendo(false);
      mal(err instanceof ErrorInvitacion && err.campo ? err.campo : 'pagar', mensajeDe(err));
    }
  };
  return (
    <div className="iv">
      <Helmet><title>Último paso | XPEAK</title><meta name="robots" content="noindex" /></Helmet>
      <Cabecera />
      <main className="box">
        <h1>Último paso</h1>
        {q.get('cancelado') && <p role="status">No se ha cobrado nada. Tu invitación sigue como la dejaste.</p>}
        <div className="res" style={{ margin: '20px 0' }}>
          <div style={{ width: 96, flex: 'none' }}><Portada plantilla={b.plantilla} datos={b.datos} /></div>
          <p style={{ overflowWrap: 'anywhere' }}><b>{titulo(b.datos)}</b><br />{mayuscula(fechaLarga(b.datos.fecha))}, {b.datos.hora}<br /><Link to="/invitaciones/crear" style={{ textDecoration: 'underline', display: 'inline-block', padding: '8px 0' }}>Cambiar algo</Link></p>
        </div>
        <p>Página propia, confirmaciones, lista de invitados y cambios sin límite hasta la fiesta.</p>
        {cobra && <><p className="tot"><span>Total</span><span>{euros(PRECIO_INVITACION)}</span></p>
        <p className="mut" style={{ marginBottom: 22 }}>Un solo pago, IVA incluido.</p></>}
        <form onSubmit={pagar} noValidate style={{ marginTop: 22 }}>
          <label className="l">Tu correo
            <input data-campo="correo" type="email" inputMode="email" autoComplete="email" placeholder="tu@correo.com" value={correo} aria-invalid={fallo?.campo === 'correo' || undefined}
              onChange={e => { setCorreo(e.target.value); setFallo(null); }} />
          </label>
          {cobra && <label className="chk" style={{ fontWeight: 400, alignItems: 'flex-start' }}>
            <input data-campo="acepta" type="checkbox" checked={acepta} onChange={e => { setAcepta(e.target.checked); setFallo(null); }} />
            <span>Acepto las <a href="/condiciones-invitaciones" target="_blank" rel="noopener">condiciones de compra</a>. Quiero que se active ya y sé que entonces pierdo los 14 días para devolverla.</span>
          </label>}
          <p className="err" role="alert" style={{ margin: '10px 0' }}>{fallo?.error}</p>
          <button className="btn full" data-campo="pagar" disabled={abriendo}>{cobra ? (abriendo ? 'Abriendo el pago…' : `Pagar ${euros(PRECIO_INVITACION)}`) : (abriendo ? 'Creando…' : 'Crear mi invitación')}</button>
        </form>
        <p className="mut" style={{ marginTop: 12, fontSize: 14 }}>{cobra ? 'Pagas con tarjeta en Stripe. XPEAK no ve ni guarda los datos de tu tarjeta.' : <>Es gratis. Al crearla aceptas las <a href="/condiciones-invitaciones" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>condiciones</a>.</>}</p>
      </main>
    </div>
  );
}
