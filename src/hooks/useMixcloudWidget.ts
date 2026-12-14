import { useCallback, useEffect, useState } from 'react';

// Puente con el reproductor embebido de Mixcloud para contar escuchas (10 nov
// 2026). Antes los sets de Mixcloud nunca sumaban: el contador necesita saber
// si suena y por dónde va, y no se le preguntaba. Habla por postMessage con el
// mismo protocolo que su widgetApi.js (leído el 10 nov 2026), así no hay que
// cargar su script ni abrir la CSP.
//
// El iframe apunta a www.mixcloud.com/widget/iframe, que redirige a este origen.
export const ORIGEN_MIXCLOUD = 'https://player-widget.mixcloud.com';

export type MensajeMixcloud =
  | { tipo: 'ready' }
  | { tipo: 'api' }
  | { tipo: 'progress'; posicion: number; duracion?: number }
  | { tipo: 'play' }
  | { tipo: 'pause' };

/** Traduce un mensaje del reproductor de Mixcloud; null si no es suyo o no interesa. */
export function leerMensajeMixcloud(datos: unknown): MensajeMixcloud | null {
  let m: { mixcloud?: string; type?: string; data?: { eventName?: string; args?: unknown[] } };
  try { m = typeof datos === 'string' ? JSON.parse(datos) : (datos as typeof m); } catch { return null; }
  if (!m || m.mixcloud !== 'playerWidget') return null;
  if (m.type === 'ready') return { tipo: 'ready' };
  if (m.type === 'api') return { tipo: 'api' };
  if (m.type !== 'event') return null;
  switch (m.data?.eventName) {
    case 'progress': {
      const pos = m.data.args?.[0];
      const dur = m.data.args?.[1];
      return typeof pos === 'number' ? { tipo: 'progress', posicion: pos, ...(typeof dur === 'number' ? { duracion: dur } : {}) } : null;
    }
    case 'play': return { tipo: 'play' };
    case 'pause':
    case 'ended':
    case 'error': return { tipo: 'pause' };
    default: return null;
  }
}

// arrancar: mandar "play" al cargar, una vez. El móvil ignora el autoplay de la dirección.
export const useMixcloudWidget = (iframe: HTMLIFrameElement | null, arrancar = false) => {
  const [sonando, setSonando] = useState(false);
  const [posicion, setPosicion] = useState(0);
  const [duracion, setDuracion] = useState(0);

  useEffect(() => {
    setSonando(false); setPosicion(0); setDuracion(0);
    if (!iframe) return;
    const pedirApi = () => iframe.contentWindow?.postMessage(JSON.stringify({ type: 'getApi' }), ORIGEN_MIXCLOUD);

    let arrancado = false;

    const alMensaje = (e: MessageEvent) => {
      if (e.origin !== ORIGEN_MIXCLOUD || e.source !== iframe.contentWindow) return;
      const m = leerMensajeMixcloud(e.data);
      if (!m) return;
      if (m.tipo === 'ready') pedirApi();
      else if (m.tipo === 'api') {
        if (!arrancar || arrancado) return;
        arrancado = true;
        iframe.contentWindow?.postMessage(JSON.stringify({ type: 'method', data: { methodId: 3, methodName: 'play', args: [] } }), ORIGEN_MIXCLOUD);
      }
      else if (m.tipo === 'progress') { setPosicion(m.posicion); setSonando(true); if (m.duracion) setDuracion(m.duracion); }
      else setSonando(m.tipo === 'play');
    };

    window.addEventListener('message', alMensaje);
    // Si el reproductor ya estaba listo antes de escuchar, se le pide igual.
    pedirApi();
    return () => window.removeEventListener('message', alMensaje);
  }, [iframe, arrancar]);

  const alternar = useCallback(() => {
    iframe?.contentWindow?.postMessage(JSON.stringify({ type: 'method', data: { methodId: 1, methodName: 'togglePlay', args: [] } }), ORIGEN_MIXCLOUD);
  }, [iframe]);

  const saltar = useCallback((segundos: number) => {
    iframe?.contentWindow?.postMessage(JSON.stringify({ type: 'method', data: { methodId: 2, methodName: 'seek', args: [segundos] } }), ORIGEN_MIXCLOUD);
    setPosicion(segundos);
  }, [iframe]);

  return { sonando, posicion, duracion, saltar, alternar };
};
