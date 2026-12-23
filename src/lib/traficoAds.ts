/**
 * ¿Esta visita viene de un anuncio de pago? (5 dic 2026, auditoría de las páginas de
 * Google Ads). Se mira el gclid/gbraid/wbraid o utm_medium=cpc de la URL de entrada y se
 * recuerda en la sesión, porque al navegar dentro de la web la URL ya no lo lleva.
 * Con tráfico de pago se quitan las salidas que no son pedir (Volver, Unirse, Publica
 * una oferta): cada clic del anuncio cuesta ~1 € y la página tiene un solo objetivo.
 */
const CLAVE = 'xpeak_trafico_ads';
const CLAVE_ORIGEN = 'xpeak_origen_ads';

// De qué anuncio viene la visita, para guardarlo en la solicitud (21 dic 2026): fuente
// (meta o google) y los parámetros de campaña, solo letras, cifras y _.- (nunca el fbclid).
// Se fija en la primera página de la visita y no se pisa al navegar.
function guardarOrigen(q: URLSearchParams) {
  if (sessionStorage.getItem(CLAVE_ORIGEN)) return;
  const fuente = (q.has('gclid') || q.has('gbraid') || q.has('wbraid') || q.get('utm_medium') === 'cpc') ? 'google' : 'meta';
  const campana = ['utm_campaign', 'utm_content', 'placement']
    .map(k => q.get(k)?.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 24)).filter(Boolean);
  sessionStorage.setItem(CLAVE_ORIGEN, [fuente, ...campana].join('|'));
}

export function origenAds(): string | null {
  if (typeof window === 'undefined') return null;
  try { return sessionStorage.getItem(CLAVE_ORIGEN); } catch { return null; }
}

// Anuncios de Meta (14 dic 2026): no llevan gclid y el utm no siempre viene. El referrer
// de Facebook o Instagram solo cuenta en las páginas de contratar, que es donde apuntan.
function vieneDeMeta(q: URLSearchParams): boolean {
  if (q.has('fbclid') || q.get('utm_medium') === 'paid') return true;
  return window.location.pathname.startsWith('/contratar-')
    && /(^|\.)(facebook|instagram)\.com$/.test(document.referrer ? new URL(document.referrer).hostname : '');
}

export function esTraficoAds(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has('gclid') || q.has('gbraid') || q.has('wbraid') || q.get('utm_medium') === 'cpc' || vieneDeMeta(q)) {
      sessionStorage.setItem(CLAVE, '1');
      guardarOrigen(q);
      return true;
    }
    return sessionStorage.getItem(CLAVE) === '1';
  } catch {
    return false;
  }
}
