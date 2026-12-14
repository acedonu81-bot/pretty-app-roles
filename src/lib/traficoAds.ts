/**
 * ¿Esta visita viene de un anuncio de pago? (5 dic 2026, auditoría de las páginas de
 * Google Ads). Se mira el gclid/gbraid/wbraid o utm_medium=cpc de la URL de entrada y se
 * recuerda en la sesión, porque al navegar dentro de la web la URL ya no lo lleva.
 * Con tráfico de pago se quitan las salidas que no son pedir (Volver, Unirse, Publica
 * una oferta): cada clic del anuncio cuesta ~1 € y la página tiene un solo objetivo.
 */
const CLAVE = 'xpeak_trafico_ads';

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
      return true;
    }
    return sessionStorage.getItem(CLAVE) === '1';
  } catch {
    return false;
  }
}
