// Al borrar la cuenta hay que desconectar «Iniciar sesión con Apple»: se cambia
// el código recién dado por el iPhone por un token y se revoca ese token.
export interface ClavesApple { equipo: string; idClave: string; clavePrivada: string; cliente: string }

const b64url = (d: Uint8Array | string) => {
  const bytes = typeof d === 'string' ? new TextEncoder().encode(d) : d;
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export async function secretoCliente(k: ClavesApple, ahora = Math.floor(Date.now() / 1000)): Promise<string> {
  const der = Uint8Array.from(atob(k.clavePrivada.replace(/\\n/g, '\n').replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
  const clave = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const cuerpo = `${b64url(JSON.stringify({ alg: 'ES256', kid: k.idClave }))}.${b64url(JSON.stringify({
    iss: k.equipo, iat: ahora, exp: ahora + 300, aud: 'https://appleid.apple.com', sub: k.cliente,
  }))}`;
  const firma = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, clave, new TextEncoder().encode(cuerpo));
  return `${cuerpo}.${b64url(new Uint8Array(firma))}`;
}

export async function revocarApple(codigo: string, k: ClavesApple, pedir: typeof fetch = fetch): Promise<boolean> {
  const client_secret = await secretoCliente(k);
  const post = (ruta: string, datos: Record<string, string>) => pedir(`https://appleid.apple.com/auth/${ruta}`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: k.cliente, client_secret, ...datos }).toString(),
  });
  const r = await post('token', { grant_type: 'authorization_code', code: codigo });
  if (!r.ok) return false;
  const t = await r.json() as { refresh_token?: string; access_token?: string };
  const token = t.refresh_token ?? t.access_token;
  if (!token) return false;
  return (await post('revoke', { token, token_type_hint: t.refresh_token ? 'refresh_token' : 'access_token' })).ok;
}
