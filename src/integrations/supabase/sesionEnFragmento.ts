/**
 * Enlaces mágicos que genera el servidor (generateLink: /acceso de los correos del
 * particular, aviso "ha dicho que sí" con enlace al chat...) vuelven con la sesión
 * en el fragmento de la URL: #access_token=…&refresh_token=… (flujo implícito). El
 * cliente es PKCE y lo rechaza ("Not a valid PKCE flow url"): el panel no veía
 * sesión, mandaba al login y ahí se perdía el fragmento. 3 de 4 visitas a /acceso
 * acabaron en /auth (medido el 3 dic 2026).
 *
 * Se recoge y se borra de la URL ANTES de crear el cliente (client.ts la guarda
 * con setSession). En /auth lo sigue haciendo Auth.tsx, que además avisa si el
 * enlace caducó y mide el alta.
 */
export function tomarSesionDelFragmento(): { access_token: string; refresh_token: string } | null {
  if (typeof window === 'undefined' || !window.location.hash || window.location.pathname === '/auth') return null;
  const h = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const access_token = h.get('access_token');
  const refresh_token = h.get('refresh_token');
  if (!access_token || !refresh_token) return null;
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  return { access_token, refresh_token };
}
