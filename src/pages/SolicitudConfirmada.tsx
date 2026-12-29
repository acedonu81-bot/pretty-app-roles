import { lazy, Suspense, useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import FeedbackWebForm from '@/components/FeedbackWebForm';
import { SERVICIO_ORGANIZA } from '@/lib/solicitudCompleta';
import { confirmarSolicitud, entrarParticular } from '@/lib/entrarParticular';
import { tokenDeAcceso } from '@/lib/particularAcceso';
import { invitacionesAnunciadas } from '@/invitaciones/activo';
import { ciudadDelEnlace, esEnMadrid } from '@/lib/localTrasSolicitud';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';

// Solo se descarga si las invitaciones están anunciadas.
const OfertaInvitacion = lazy(() => import('@/invitaciones/venta/OfertaInvitacion'));

/**
 * Botón "Confirmar y enviar" del email del particular (18 oct 2026). Hasta que
 * lo pulsa no se reparte su solicitud: así no llegan pruebas ni emails falsos
 * a los profesionales. La confirmación la hace esta página con JS (POST) y no
 * el enlace en sí, para que los antivirus del correo que abren los enlaces
 * (Outlook/Hotmail) no la confirmen solos.
 *
 * 3 dic 2026: la petición la lanza ya el HTML (prerender-meta.mjs) sin esperar a
 * React, unos 4 s antes en 4G lento; aquí se recoge (lib/entrarParticular.ts). Y
 * "Ir a mis mensajes" entra al chat con el acceso firmado que devuelve la
 * confirmación: antes llevaba al login, con una contraseña que el particular no tiene.
 */
export default function SolicitudConfirmada() {
  const [estado, setEstado] = useState<'cargando' | 'ok' | 'error'>('cargando');
  const [enviadas, setEnviadas] = useState<number | null>(null);
  const [organiza, setOrganiza] = useState(false);
  const [ya, setYa] = useState(false);
  // Solicitud directa desde un perfil (10 dic 2026): solo le llega a esta persona.
  const [profesional, setProfesional] = useState<string | null>(null);
  const [acceso, setAcceso] = useState<string | null>(null);
  const [claveAnulada, setClaveAnulada] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fbHecho, setFbHecho] = useState(false);
  const [enMadrid, setEnMadrid] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('t');
    if (!t) { setEstado('error'); return; }
    setEnMadrid(esEnMadrid(ciudadDelEnlace(t)));
    let vivo = true;
    confirmarSolicitud(t).then(r => {
      if (!vivo) return;
      if (r.estado !== 'ok') {
        setError(r.estado === 'error' ? r.motivo : null);
        setEstado('error');
        return;
      }
      setEnviadas(r.enviadas);
      setOrganiza(r.servicio === SERVICIO_ORGANIZA);
      setYa(r.ya);
      setProfesional(r.profesional);
      setAcceso(tokenDeAcceso(r.acceso));
      setClaveAnulada(r.claveAnulada);
      setEstado('ok');
      if (!r.ya) (window as any).gtag?.('event', 'generate_lead', { lead_type: 'particular_confirmado' });
    });
    return () => { vivo = false; };
  }, []);

  const irAMensajes = async () => {
    (window as any).gtag?.('event', 'particular_ir_mensajes');
    // Su contraseña de antes ya no vale: entra con su correo, sin contraseña.
    if (claveAnulada) { navigate('/auth?acceso=1'); return; }
    // Sin acceso firmado (cuenta que ya existía con contraseña): el panel le pide entrar.
    if (!acceso) { navigate('/dashboard?view=messages'); return; }
    setEntrando(true);
    const r = await entrarParticular(acceso);
    if (r.tipo === 'dentro') navigate(r.destino);
    // Enlace caducado o fallo: pide uno nuevo con su correo, sin contraseña.
    else if (r.tipo === 'error') navigate('/auth?acceso=1');
  };

  return (
    <>
      <Helmet>
        <title>Solicitud confirmada | XPEAK</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#FFFFFF', color: '#111' }}>
        <div className="w-full max-w-sm text-center">
          <a href="/" className="inline-block text-lg font-black tracking-tight mb-10" style={{ color: '#8B6A00' }}>XPEAK</a>

          {estado === 'cargando' && <p className="text-sm" style={{ color: '#374151' }}>Enviando tu solicitud…</p>}

          {estado === 'ok' && (
            <div>
              <CheckCircle size={48} className="mx-auto mb-5" style={{ color: '#059669' }} />
              <h1 className="text-xl font-black mb-3">Solicitud enviada</h1>
              <p className="text-sm mb-3" style={{ color: '#374151' }}>
                {ya
                  ? 'Ya la habías confirmado: está enviada.'
                  : organiza
                  ? 'La ha recibido nuestro equipo.'
                  : profesional
                  ? `Se la hemos mandado a ${profesional}.`
                  : enviadas
                  ? `Se la hemos mandado a ${enviadas} ${enviadas === 1 ? 'profesional' : 'profesionales'}.`
                  : 'La estamos revisando para mandársela a los profesionales adecuados.'}
              </p>
              <p className="text-sm mb-8" style={{ color: '#374151' }}>
                {organiza
                  ? 'Te escribimos para entender qué necesitas y contarte el precio antes de empezar. No hay ningún cobro hasta que lo aceptes.'
                  : profesional
                  ? `${profesional} te contestará por Mensajes. Si puedes, quédate pendiente; si no, te avisamos por correo cuando te escriba.`
                  : 'Los profesionales suelen contestar por Mensajes, a veces en pocos minutos. Si puedes, quédate pendiente; si no, te avisamos por correo cuando uno diga que sí.'}
              </p>
              {claveAnulada && (
                <p className="text-sm mb-6" style={{ color: '#374151' }}>
                  Ya tenías cuenta con este correo. Por seguridad, su contraseña ha dejado de valer. Pulsa el botón y te mandamos un enlace para entrar.
                </p>
              )}
              {/* 30 nov 2026: Maria (boda Benicàssim) confirmó a las 15:06 y DjPTC
                  le escribió por el chat a las 15:08. "No tienes que hacer nada
                  más" invitaba a cerrar la pestaña justo cuando llega la respuesta. */}
              {!organiza && (
                <button type="button" onClick={irAMensajes} disabled={entrando}
                  className="inline-block mb-8 px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-70"
                  style={{ background: '#111', color: '#fff' }}>
                  {entrando ? 'Entrando…' : 'Ir a mis mensajes'}
                </button>
              )}
              {!organiza && enMadrid && <KomvoBanner origen="solicitud" trasSolicitud className="mb-6" />}
              {!organiza && invitacionesAnunciadas() && (
                <div className="mb-8"><Suspense fallback={null}><OfertaInvitacion /></Suspense></div>
              )}
              <div className="text-left mb-8 p-4 rounded-2xl" style={{ background: '#FBF3DD', border: '1px solid rgba(122,98,22,0.16)' }}>
                {fbHecho
                  ? <p className="text-sm font-bold text-center" style={{ color: '#111' }}>Gracias, lo leemos todo.</p>
                  : <FeedbackWebForm momento="solicitud" rol="particular" onEnviado={() => setFbHecho(true)} />}
              </div>
              <a href="/" className="inline-block px-6 py-3 rounded-xl text-sm font-bold"
                style={{ background: '#FBF3DD', border: '1px solid rgba(122,98,22,0.16)', color: '#374151' }}>
                Volver a XPEAK
              </a>
            </div>
          )}

          {estado === 'error' && (
            <div>
              <h1 className="text-xl font-black mb-3">No se ha podido enviar</h1>
              <p className="text-sm mb-6" style={{ color: '#374151' }}>
                {error ?? 'El enlace no es válido. Vuelve a enviar la solicitud desde xpeak.es.'}
              </p>
              <p className="text-xs" style={{ color: '#6b7280' }}>
                ¿Dudas? Escríbenos a{' '}
                <a href="mailto:info@xpeak.site" style={{ color: '#8B6A00' }}>info@xpeak.site</a>
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
