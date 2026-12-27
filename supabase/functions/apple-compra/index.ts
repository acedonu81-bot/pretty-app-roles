// La app de iPhone presenta aquí cada compra de Apple. Se comprueba la firma y se activa el plan.
import { verificarFirma } from '../_shared/appleFirma.ts';
import { argsDeCompra } from '../_shared/appleCompras.ts';
import { admin, cabeceras, respuesta, usuarioDe } from '../_shared/cobrosHttp.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabeceras(req) });
  if (req.method !== 'POST') return respuesta(req, { error: 'metodo' }, 405);
  const user = await usuarioDe(req);
  if (!user) return respuesta(req, { error: 'sin_sesion' }, 401);

  const { firma } = await req.json().catch(() => ({}));
  let tx;
  try { tx = await verificarFirma(firma); } catch { return respuesta(req, { error: 'firma_no_valida' }, 400); }

  const args = argsDeCompra(tx, user.id);
  if ('error' in args) {
    // La sustituida por otra no es un fallo: la app puede darla por cerrada.
    return args.error === 'sustituida' ? respuesta(req, { resultado: 'viejo' }) : respuesta(req, { error: args.error }, 400);
  }
  const { data, error } = await admin().rpc('guardar_compra_apple', args);
  if (error) {
    console.error('[apple-compra]', error.message);
    return respuesta(req, { error: 'no_guardada' }, 500);
  }
  if (data === 'otra_cuenta') return respuesta(req, { error: 'otra_cuenta' }, 409);
  return respuesta(req, { resultado: data });
});
