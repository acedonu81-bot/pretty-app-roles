import { createPortal } from 'react-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import { logEvent } from '@/lib/track';
import { esTraficoAds } from '@/lib/traficoAds';
import { useLocation } from 'react-router-dom';
import { Mic, MicOff, PhoneOff, Loader2 } from 'lucide-react';
import type { Conversation } from '@elevenlabs/client';
import { unlockIosAudioForSession } from 'elevenlabs-audio-unlock';

/**
 * Asistente de voz de XPEAK (ElevenLabs), piloto aprobado el 4 dic 2026
 * (ficha XDS en 07-documentos/agente-voz-elevenlabs-dic-2026.md).
 *
 * Botón propio en vez del widget de ElevenLabs (5 dic 2026): con el widget,
 * al pulsar salía un aviso, un chat y un enlace a ElevenLabs; el usuario lo
 * quería directo. Un toque pide el micrófono y el asistente empieza a hablar.
 *
 * El SDK (@elevenlabs/client) se importa solo al pulsar, y los worklets de
 * audio se sirven desde /voz/ para no depender de CDNs ni abrir la CSP.
 *
 * iPhone (5 dic 2026): en móvil no se oía. iOS solo deja sonar el audio si se
 * desbloquea dentro del toque, y el SDK lo hace al cargarse; como lo cargamos
 * al pulsar, llegaba tarde y el AudioContext se quedaba en pausa. Ahora se
 * desbloquea antes del primer await con el mismo módulo del SDK, que luego
 * reutiliza ese AudioContext.
 */
const AGENT_ID = 'agent_6901m90kcsyaebq881rz1c2r6avp';

const RUTAS: Record<string, string> = {
  '/': 'general',
  '/cumpleanos/contratar-mago': 'mago',
  '/cumpleanos/contratar-animador': 'animador',
  '/blog/donde-contratar-animador-mago-cumpleanos': 'cumple',
};

// Saludo corto y suave, igual en todas las páginas (decisión de Daniel, 6 dic
// 2026): el agente ya pregunta después la fecha, la zona y lo que necesita.
const PRIMER_MENSAJE = '¡Hola, soy Xpeaky! ¿Me cuentas y te ayudo?';

const BOTON: Record<string, string> = {
  mago: '¿Te busco un mago?',
  animador: '¿Te busco animador?',
  cumple: '¿Te ayudo con el cumple?',
  dj: '¿Te busco un DJ?',
};

/** Tema de la página: rutas fijas del piloto y, desde el 4 dic 2026, todos los blogs. */
function temaDe(ruta: string): string | undefined {
  if (RUTAS[ruta]) return RUTAS[ruta];
  if (!ruta.startsWith('/blog/')) return undefined;
  if (/mago|animador|cumple/.test(ruta)) return 'cumple';
  if (/dj|disco-movil|musica/.test(ruta)) return 'dj';
  return 'blog';
}

/** Safari de escritorio o cualquier navegador de iPhone/iPad (todos son WebKit). */
function esWebKit(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
  return ios || /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(ua);
}

function fechaHoy(): string {
  return new Date().toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid',
  });
}

function evento(nombre: string, params: Record<string, string>) {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.('event', nombre, params);
}

type Estado = 'reposo' | 'conectando' | 'escuchando' | 'hablando' | 'error';

const AgenteVoz = () => {
  const { pathname } = useLocation();
  const ruta = pathname.replace(/\/+$/, '') || '/';
  // 20 dic 2026: en DJ Madrid solo para quien llega desde un anuncio.
  const tema = temaDe(ruta) ?? (ruta === '/contratar-dj/madrid' && esTraficoAds() ? 'dj' : undefined);

  const [estado, setEstado] = useState<Estado>('reposo');
  const [error, setError] = useState('');
  const [ultimo, setUltimo] = useState('');
  const [silenciado, setSilenciado] = useState(false);
  const [conVideo, setConVideo] = useState(false);
  const [videoEnMarcha, setVideoEnMarcha] = useState(false);
  const [saludo, setSaludo] = useState(false);
  // 9 dic 2026: en el móvil el muñeco salía encima del aviso de cookies, que ya
  // ocupa el pie de la pantalla. Espera a que se elija, como el bocadillo.
  const [cookiesElegidas, setCookiesElegidas] = useState(() => {
    try { return !!localStorage.getItem('xpeak-cookie-consent'); } catch { return true; }
  });
  useEffect(() => {
    if (cookiesElegidas) return;
    let vueltas = 0;
    const iv = window.setInterval(() => {
      try {
        if (localStorage.getItem('xpeak-cookie-consent') || ++vueltas > 300) { setCookiesElegidas(true); window.clearInterval(iv); }
      } catch { setCookiesElegidas(true); window.clearInterval(iv); }
    }, 1000);
    return () => window.clearInterval(iv);
  }, [cookiesElegidas]);
  const conv = useRef<Conversation | null>(null);
  // DJ Madrid desde anuncio (20 dic 2026): el muñeco va en la cabecera de la página, en el hueco
  // que deja CityLanding; abajo tapaba las fichas de los DJs.
  const enCabecera = ruta === '/contratar-dj/madrid' && esTraficoAds();
  const [hueco, setHueco] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setHueco(null);
    if (!enCabecera) return;
    let vueltas = 0;
    // La página carga aparte: el hueco puede tardar en existir.
    const iv = window.setInterval(() => {
      const el = document.getElementById('xpeaky-cabecera');
      if (el) setHueco(el);
      if (el || ++vueltas > 100) window.clearInterval(iv);
    }, 100);
    return () => window.clearInterval(iv);
  }, [enCabecera]);
  const arrancando = useRef(false);

  const colgar = useCallback(async () => {
    const c = conv.current;
    conv.current = null;
    setEstado('reposo');
    setUltimo('');
    setSilenciado(false);
    if (c) await c.endSession().catch(() => {});
  }, []);

  // Xpeaky (6 dic 2026): primero la foto (6 KB); el vídeo del saludo llega a
  // los 3 s para no tocar la carga, y nunca con "reducir movimiento". El
  // bocadillo sale una vez por visita y se va solo a los 4 s.
  useEffect(() => {
    if (!tema) return;
    const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t1 = window.setTimeout(() => { if (!quieto) setConVideo(true); }, 3000);
    // El banner de cookies tapa esta esquina: el bocadillo espera a que se
    // haya elegido (xpeak-cookie-consent) y sale 1,5 s después.
    let t3 = 0;
    let vueltas = 0;
    const iv = window.setInterval(() => {
      try {
        if (sessionStorage.getItem('xpeaky_saludo') || ++vueltas > 90) { window.clearInterval(iv); return; }
        if (vueltas < 3 || !localStorage.getItem('xpeak-cookie-consent')) return;
        // Escondido por la fila de DJs de la portada: el saludo espera a que se le vea.
        if (document.documentElement.hasAttribute('data-fila-djs') && window.innerWidth < 1440) return;
        window.clearInterval(iv);
        sessionStorage.setItem('xpeaky_saludo', '1');
        setSaludo(true);
        t3 = window.setTimeout(() => setSaludo(false), 4000);
        // 17 dic 2026: tapaba el título de la portada en el iPhone; se va
        // a los 4 s o en cuanto el usuario hace scroll.
        window.addEventListener('scroll', () => setSaludo(false), { once: true, passive: true });
      } catch { window.clearInterval(iv); }
    }, 1000);
    return () => { window.clearTimeout(t1); window.clearInterval(iv); window.clearTimeout(t3); };
  }, [tema]);

  // Al cambiar de página o desmontar, se cuelga.
  useEffect(() => () => { void colgar(); }, [ruta, colgar]);

  const empezar = useCallback(async () => {
    if (!tema || conv.current || arrancando.current) return;
    arrancando.current = true;
    // Toques y fallos: en los navegadores de Facebook e Instagram el micrófono no siempre funciona.
    void logEvent('cta_click', ruta, `voz toque tema=${tema}`);
    // Antes de cualquier await: tiene que ocurrir dentro del toque.
    unlockIosAudioForSession();
    setEstado('conectando');
    setError('');
    try {
      const { Conversation } = await import('@elevenlabs/client');
      const c = await Conversation.startSession({
        agentId: AGENT_ID,
        // Android (5 dic 2026): por websocket el servidor oía al usuario y el
        // agente respondía, pero en el móvil no sonaba nada. WebRTC reproduce
        // la voz como una llamada (LiveKit), que es lo que Android sí suena.
        connectionType: /android/i.test(navigator.userAgent) ? 'webrtc' : 'websocket',
        workletPaths: {
          rawAudioProcessor: '/voz/rawAudioProcessor.js',
          audioConcatProcessor: '/voz/audioConcatProcessor.js',
        },
        libsampleratePath: '/voz/libsamplerate.worklet.js',
        dynamicVariables: { pagina: ruta, tema, fecha_hoy: fechaHoy() },
        overrides: { agent: { firstMessage: PRIMER_MENSAJE } },
        onConnect: () => {
          setEstado('hablando');
          evento('agente_voz_abierto', { pagina: ruta, tema });
          // También en la analítica propia (11 dic 2026): en GA4 no aparecía ningún uso.
          void logEvent('cta_click', ruta, `voz abierta tema=${tema}`);
        },
        onModeChange: ({ mode }) => setEstado(mode === 'speaking' ? 'hablando' : 'escuchando'),
        onMessage: ({ source, message }) => { if (source === 'ai') setUltimo(message); },
        onDisconnect: () => { conv.current = null; setEstado('reposo'); setUltimo(''); setSilenciado(false); },
        onError: () => { setError('Se ha cortado la conexión. Vuelve a intentarlo.'); },
      });
      conv.current = c;
    } catch (e) {
      conv.current = null;
      const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e);
      void logEvent('cta_click', ruta, `voz fallo ${e instanceof Error ? e.name : 'error'}`);
      // "Access denied" de dominio no autorizado no es un problema de micro.
      setError(/NotAllowedError|Permission denied|permission/i.test(msg) && !/not authorized/i.test(msg)
        ? 'Necesito permiso para usar el micrófono. Actívalo en tu navegador y vuelve a pulsar.'
        : 'No he podido conectar. Vuelve a intentarlo en un momento.');
      setEstado('error');
    } finally {
      arrancando.current = false;
    }
  }, [tema, ruta]);

  const alternarMicro = () => {
    const c = conv.current;
    if (!c) return;
    c.setMicMuted(!silenciado);
    setSilenciado(!silenciado);
  };

  if (!AGENT_ID || !tema || !cookiesElegidas) return null;

  const enLlamada = estado === 'escuchando' || estado === 'hablando';

  const boton = !enLlamada && estado !== 'conectando' && (
        <button
          type="button"
          onClick={() => { void empezar(); }}
          // 80 px en el móvil (antes 112): tapaba botones del contenido.
          className={enCabecera ? 'flex items-center gap-1.5 active:scale-95' : 'relative h-20 w-20 sm:h-28 sm:w-28 transition-transform hover:scale-[1.05] active:scale-95'}
          style={enCabecera ? undefined : { filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.22))' }}
          aria-label={`${BOTON[tema] ?? '¿Te ayudo con tu fiesta?'} Habla con Xpeaky, el asistente de voz de XPEAK`}
          title={BOTON[tema] ?? '¿Te ayudo con tu fiesta?'}
        >
          {/* Solo el muñeco, sin círculo (decisión de Daniel, 6 dic 2026).
              Vídeo con transparencia: Safari/iPhone solo la entiende en HEVC
              (.mov) y Chrome/Android en VP9 (.webm); Chrome con HEVC por
              hardware lo pintaría con fondo negro, por eso se elige por UA. */}
          {/* La foto se oculta cuando el vídeo arranca: con fondo transparente
              se verían los dos a la vez (Xpeaky doble). */}
          <span className={enCabecera ? 'relative block h-12 w-12 shrink-0' : 'contents'}>
          <img
            src="/xpeaky/xpeaky.png" alt="" width={112} height={112}
            className="h-full w-full object-contain"
            style={{ opacity: videoEnMarcha ? 0 : 1 }}
          />
          {conVideo && (
            <video
              src={esWebKit() ? '/xpeaky/xpeaky-saludo-hevc.mov' : '/xpeaky/xpeaky-saludo.webm'}
              autoPlay muted loop playsInline preload="auto"
              aria-hidden="true"
              // Invisible hasta que de verdad se reproduce: con ahorro de
              // batería iOS no arranca vídeos solos y pondría su botón de play.
              onPlaying={() => setVideoEnMarcha(true)}
              className="absolute inset-0 h-full w-full object-contain transition-opacity duration-200"
              style={{ opacity: videoEnMarcha ? 1 : 0 }}
            />
          )}
          </span>
          {enCabecera && <span className="text-xs font-bold leading-tight text-left" style={{ color: '#8B6A00' }}>Pídelo<br />hablando</span>}
        </button>
  );

  return (
    <div
      className="fixed z-[60] left-3 sm:left-5 flex flex-col items-start gap-2"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)', maxWidth: 'min(340px, calc(100vw - 24px))' }}
      data-agente-voz={estado === 'reposo' ? 'reposo' : 'activo'}
    >
      {(enLlamada || estado === 'conectando') && (
        <div
          className="rounded-2xl border shadow-lg p-4 w-full"
          style={{ background: '#FFFDF7', borderColor: '#EADFC0' }}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3">
            {/* Xpeaky en bucle (6 dic 2026): mueve boca y manos mientras el
                agente habla y escucha atento mientras habla el usuario. Los dos
                vídeos se cargan a la vez y se cambia con fundido. */}
            <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full" style={{ background: '#FFFDF7', border: '2px solid #D4AF37' }}>
              <img src="/xpeaky/xpeaky.jpg" alt="Xpeaky" width={80} height={80} className="absolute inset-0 h-full w-full object-cover" />
              {(['hablando', 'escuchando'] as const).map((modo) => (
                <video
                  key={modo}
                  src={`/xpeaky/xpeaky-${modo}.mp4`}
                  autoPlay muted loop playsInline preload="auto"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
                  style={{ opacity: (estado === modo || (modo === 'escuchando' && estado === 'conectando')) ? 1 : 0 }}
                />
              ))}
              {estado === 'conectando' && (
                <span className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(255,253,247,.45)' }}>
                  <Loader2 className="h-6 w-6 animate-spin" style={{ color: '#8B6A00' }} />
                </span>
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold" style={{ color: '#141414' }}>
                {estado === 'conectando' ? 'Conectando…' : estado === 'hablando' ? 'Xpeaky te está hablando' : silenciado ? 'Micrófono silenciado' : 'Te escucho…'}
              </p>
              <p className="text-[11px] leading-tight" style={{ color: '#6B5A2A' }}>
                Asistente de IA de XPEAK. Se transcribe la conversación. <a href="/privacidad" className="underline">Privacidad</a>
              </p>
            </div>
          </div>
          {ultimo && (
            <p className="mt-3 text-sm leading-snug line-clamp-4" style={{ color: '#333' }}>{ultimo}</p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={alternarMicro}
              disabled={!enLlamada}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-sm font-semibold disabled:opacity-50"
              style={{ borderColor: '#D4AF37', color: '#8B6A00', background: '#FFFFFF' }}
            >
              {silenciado ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              {silenciado ? 'Activar micro' : 'Silenciar'}
            </button>
            <button
              type="button"
              onClick={() => { void colgar(); }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-white"
              style={{ background: '#B42318' }}
            >
              <PhoneOff className="h-4 w-4" /> Colgar
            </button>
          </div>
        </div>
      )}

      {estado === 'error' && error && (
        <div className="rounded-xl border px-3 py-2 text-xs shadow" style={{ background: '#FFFDF7', borderColor: '#EADFC0', color: '#141414' }} role="alert">
          {error}
        </div>
      )}

      {!enCabecera && !enLlamada && estado !== 'conectando' && saludo && (
        <button
          type="button"
          data-agente-saludo
          onClick={() => { setSaludo(false); void empezar(); }}
          className="ml-1 rounded-2xl rounded-bl-sm border px-3 py-2 text-left text-sm leading-snug shadow-lg animate-in fade-in slide-in-from-bottom-2"
          style={{ background: '#FFFFFF', borderColor: '#EADFC0', color: '#141414', maxWidth: 240 }}
        >
          ¡Hola! Soy <b style={{ color: '#8B6A00' }}>Xpeaky</b>. ¿Me cuentas tu fiesta? Toca y habla, sin escribir nada.
        </button>
      )}

      {!enCabecera && boton}
      {enCabecera && hueco && createPortal(boton, hueco)}
    </div>
  );
};

export default AgenteVoz;
