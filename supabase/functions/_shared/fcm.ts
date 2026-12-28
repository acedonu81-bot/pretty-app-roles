// Avisos a la app de Android (28 dic 2026): Google los reparte con FCM.
// Aquí va la parte sin red, para poder probarla; el envío está en send-push.

export interface CuentaServicio { project_id: string; client_email: string; private_key: string }

/** Lee el secreto FCM_SERVICE_ACCOUNT (el JSON que descarga Firebase). null si falta o está roto. */
export function leerCuenta(json?: string | null): CuentaServicio | null {
  try {
    const c = JSON.parse(json ?? '');
    return c?.project_id && c?.client_email && c?.private_key ? c : null;
  } catch { return null; }
}

/** Lo que Google espera por cada aviso. `url` viaja en data: es lo que abre la app al tocarlo. */
export function mensajeFcm(token: string, title: string, body: string, url?: string, tag?: string) {
  const data: Record<string, string> = {};
  if (url) data.url = url;
  if (tag) data.tag = tag;
  return {
    message: {
      token,
      notification: { title, body },
      data,
      android: {
        priority: 'HIGH',
        // Mismo `tag` = el aviso nuevo sustituye al anterior, como en la web.
        notification: { channel_id: 'avisos', sound: 'default', ...(tag ? { tag } : {}) },
      },
    },
  };
}

/** ¿El móvil ya no existe (app desinstalada)? Solo entonces se borra: un 400 por un
 *  aviso mal hecho no puede dejar a la persona sin avisos para siempre. */
export function tokenMuerto(status: number, cuerpo: string): boolean {
  if (status === 404) return true;
  return /"errorCode"\s*:\s*"UNREGISTERED"/.test(cuerpo)
    || (status === 400 && /not a valid FCM registration token/i.test(cuerpo));
}
