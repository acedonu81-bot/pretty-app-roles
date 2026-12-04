import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Asistente de voz y texto de XPEAK (ElevenLabs), piloto aprobado el 4 dic 2026
 * (ficha XDS en 07-documentos/agente-voz-elevenlabs-dic-2026.md).
 *
 * Solo en las páginas del piloto y en todos los blogs. El script del widget se inyecta tarde (tras
 * unos segundos o el primer scroll) para no penalizar la carga ni el SEO.
 * Sin AGENT_ID no hace nada, así que es seguro desplegarlo antes de tener el
 * agente creado.
 */
const AGENT_ID = 'agent_6901m90kcsyaebq881rz1c2r6avp';

const RUTAS: Record<string, string> = {
  '/': 'general',
  '/cumpleanos/contratar-mago': 'mago',
  '/cumpleanos/contratar-animador': 'animador',
  '/blog/donde-contratar-animador-mago-cumpleanos': 'cumple',
};

const PRIMER_MENSAJE: Record<string, string> = {
  general: '¡Hola! Soy el asistente de XPEAK. ¿Estás organizando un cumpleaños o una fiesta? Dime qué día y en qué zona y te digo quién está disponible y cuánto cuesta.',
  mago: '¡Hola! ¿Buscas un mago para un cumpleaños? Dime la fecha y la zona y te enseño magos reales con su precio.',
  animador: '¡Hola! ¿Buscas animador para un cumple? Dime la fecha, la zona y la edad de los niños y te digo quién puede.',
  cumple: '¡Hola! ¿Dudas entre mago o animador para el cumple? Dime la edad de los niños, la fecha y la zona y te digo quién encaja y cuánto cuesta.',
  dj: '¡Hola! ¿Buscas DJ para tu fiesta? Dime la fecha, la zona y el tipo de fiesta y te enseño DJs reales con su precio.',
  blog: '¡Hola! Soy el asistente de XPEAK. ¿Estás organizando una fiesta o un evento? Dime qué necesitas, la fecha y la zona y te digo quién está disponible y cuánto cuesta.',
};

/** Tema de la página: rutas fijas del piloto y, desde el 4 dic 2026, todos los blogs. */
function temaDe(ruta: string): string | undefined {
  if (RUTAS[ruta]) return RUTAS[ruta];
  if (!ruta.startsWith('/blog/')) return undefined;
  if (/mago|animador|cumple/.test(ruta)) return 'cumple';
  if (/dj|disco-movil|musica/.test(ruta)) return 'dj';
  return 'blog';
}

// Versión fijada + SRI: si el archivo del CDN cambia, el navegador no lo ejecuta.
// Para actualizar: nueva versión aquí, recalcular el hash (openssl dgst -sha384 -binary | base64)
// y cambiar la URL exacta en la CSP de vercel.json.
const SCRIPT_SRC = 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.29.1/dist/index.js';
const SCRIPT_SRI = 'sha384-DF3jQQXRlW/O/hK6YF4XwjTaaN8TIQv6YxJGnL0n9yp4jJApzYshshWYtz8zTwBp';
const ESPERA_MS = 4000;

function fechaHoy(): string {
  return new Date().toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid',
  });
}

function cargarScript() {
  if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
  const s = document.createElement('script');
  s.src = SCRIPT_SRC;
  s.integrity = SCRIPT_SRI;
  s.crossOrigin = 'anonymous';
  s.async = true;
  s.type = 'text/javascript';
  document.body.appendChild(s);
}

function evento(nombre: string, params: Record<string, string>) {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.('event', nombre, params);
}

const AgenteVoz = () => {
  const { pathname } = useLocation();
  const ruta = pathname.replace(/\/+$/, '') || '/';
  const tema = temaDe(ruta);

  useEffect(() => {
    if (!AGENT_ID || !tema) return;

    let widget: HTMLElement | null = null;
    let montado = false;

    const montar = () => {
      if (montado) return;
      montado = true;
      window.removeEventListener('scroll', montar);
      cargarScript();
      widget = document.createElement('elevenlabs-convai');
      widget.setAttribute('agent-id', AGENT_ID);
      widget.setAttribute('dynamic-variables', JSON.stringify({ pagina: ruta, tema, fecha_hoy: fechaHoy() }));
      widget.setAttribute('override-first-message', PRIMER_MENSAJE[tema] ?? PRIMER_MENSAJE.general);
      widget.addEventListener('elevenlabs-convai:call', () => evento('agente_voz_abierto', { pagina: ruta, tema }));
      document.body.appendChild(widget);
    };

    const t = window.setTimeout(montar, ESPERA_MS);
    window.addEventListener('scroll', montar, { once: true, passive: true });

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('scroll', montar);
      widget?.remove();
    };
  }, [ruta, tema]);

  return null;
};

export default AgenteVoz;
